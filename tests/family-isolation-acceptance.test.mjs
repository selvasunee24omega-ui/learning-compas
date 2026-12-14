// Family-first isolation acceptance suite (founder decision 5 Dec 2026, LLC-44).
// One test per required case, run against the real authorization policy and the family adapters, with
// synthetic fixtures only: two families, three children in one, a co-parent with a partial grant, and a
// shared device whose tabs can go stale. Server and database layers are covered separately (see
// docs/FAMILY_ISOLATION_ACCEPTANCE.md).
import test from 'node:test'
import assert from 'node:assert/strict'
import {authorize} from '../.inquiry-test/family-authorization.js'
import {createFixtureRepository} from '../.inquiry-test/family-repository.js'
import {buildEngineContext} from '../.inquiry-test/family-engine-context.js'
import {projectEngineContext} from '../.inquiry-test/family-engine-policy.js'
import {loadFamilyWorkspace} from '../.inquiry-test/family-workspace.js'
import {changeDevelopmentBand, ageBands, educationalCoverage} from '../.inquiry-test/family-development.js'
import {planDataRight} from '../.inquiry-test/family-data-rights.js'
import {planLegacyMigration} from '../.inquiry-test/family-migration.js'
import {validateMediaCompletion} from '../.inquiry-test/family-media.js'
import {composeQuestionCollection} from '../.inquiry-test/question-led/questionCollection.js'

const ALL = ['read', 'write', 'export', 'delete']
// Two synthetic families. Family 1: parent p1 with all three children; co-parent p3 granted only child b.
// Family 2: parent p2 with child z.
function world() {
  const now = 1000
  const sessions = {p1: {accountId: 'p1', expiresAt: 5000, revoked: false}, p2: {accountId: 'p2', expiresAt: 5000, revoked: false},
    p3: {accountId: 'p3', expiresAt: 5000, revoked: false}}
  const members = {p1: 'f1', p2: 'f2', p3: 'f1'}
  const children = {a: 'f1', b: 'f1', c: 'f1', z: 'f2'}
  const grants = {p1: {a: ALL, b: ALL, c: ALL}, p2: {z: ALL}, p3: {b: ['read', 'write']}}
  const withdrawn = new Set()
  const policy = account => (scope, operation) => authorize(sessions[account],
    {familyId: scope.familyId, childId: scope.childId, operation, purpose: 'learning'},
    {accountId: account, familyId: members[account], active: true},
    children[scope.childId] ? {id: scope.childId, familyId: children[scope.childId], active: true} : null,
    grants[account]?.[scope.childId] ? {accountId: account, familyId: members[account], childId: scope.childId, active: true, operations: grants[account][scope.childId]} : null,
    {familyId: children[scope.childId], childId: scope.childId, purpose: 'learning', active: !withdrawn.has(scope.childId)}, now)
  // One shared device: switching child bumps the generation, so contexts captured before a switch go stale.
  let generation = 1
  const device = {
    generation: () => generation,
    open: (familyId, childId) => { generation++; return {familyId, childId, generation} },
  }
  const repoFor = account => {
    const r = createFixtureRepository(policy(account), device.generation)
    return r
  }
  return {sessions, withdrawn, device, repoFor, policy}
}
const record = (c, id, payload, revision = 1, kind = 'question') => ({familyId: c.familyId, childId: c.childId, id, kind, revision, payload})

test('one parent context holds three independent child profiles with stable opaque IDs across age changes', () => {
  const {device, repoFor} = world()
  const repo = repoFor('p1')
  const bands = {a: '6-9', b: '3-6', c: '9-12'}
  for (const id of ['a', 'b', 'c']) { const c = device.open('f1', id); repo.write(c, record(c, 'note', `about ${id}`)) }
  for (const id of ['a', 'b', 'c']) {
    const c = device.open('f1', id)
    assert.deepEqual(repo.read(c).map(r => r.payload), [`about ${id}`])
    const moved = changeDevelopmentBand({familyId: 'f1', childId: id, band: bands[id], revision: 3}, c, id === 'b' ? '6-9' : bands[id], 3)
    assert.equal(moved.childId, id, 'the child keeps the same ID across an age transition')
  }
  assert.deepEqual(ageBands, ['unknown', '0-3', '3-6', '6-9', '9-12', '12-15', '15-18'], 'configuration extends 0–18')
  assert.equal(educationalCoverage('6-9'), 'mvp-scope')
  assert.equal(educationalCoverage('3-6'), 'not-validated', 'educational coverage stays 6–9 for the MVP')
})

test('switching profile on a shared device invalidates every earlier context, for every operation', async () => {
  const {device, repoFor} = world()
  const repo = repoFor('p1')
  const a = device.open('f1', 'a'); repo.write(a, record(a, 'q1', 'a’s question'))
  const b = device.open('f1', 'b')
  for (const op of [() => repo.read(a), () => repo.export(a), () => repo.write(a, record(a, 'q2', 'late write')), () => repo.remove(a, 'q1', 1)])
    assert.throws(op, /Access denied/)
  assert.deepEqual(repo.read(b), [], 'the new child starts with nothing from the sibling')
  // A workspace load in flight when the parent switches must not deliver the old child's data.
  const c1 = device.open('f1', 'a')
  await assert.rejects(loadFamilyWorkspace(c1, {familyId: 'f1', childId: 'a', band: '6-9'}, [],
    async ctx => { const rows = repo.read(ctx); device.open('f1', 'c'); return rows }, () => ({familyId: 'f1', childId: 'c', generation: device.generation()})), /Context mismatch/)
})

test('a stale tab cannot act after another tab switched child', () => {
  const {device, repoFor} = world()
  const repo = repoFor('p1')
  const tab1 = device.open('f1', 'a')
  const tab2 = device.open('f1', 'b')
  assert.throws(() => repo.write(tab1, record(tab1, 'x', 'from stale tab')), /Access denied/)
  repo.write(tab2, record(tab2, 'x', 'from current tab'))
  const back = device.open('f1', 'a')
  assert.deepEqual(repo.read(back), [], 'nothing from the stale tab reached child a')
})

test('unauthorized cross-family access is denied in both directions, including forged records', () => {
  const {device, repoFor} = world()
  const p1 = repoFor('p1'), p2 = repoFor('p2')
  const z = device.open('f2', 'z'); p2.write(z, record(z, 'q', 'family 2'))
  const zAsP1 = device.open('f2', 'z')
  for (const op of ['read', 'export']) assert.throws(() => p1[op](zAsP1), /Access denied/)
  assert.throws(() => p1.write(zAsP1, record(zAsP1, 'q2', 'intrusion')), /Access denied/)
  const a = device.open('f1', 'a')
  assert.throws(() => p2.read(a), /Access denied/)
  // A record claiming another family cannot be written through one's own context.
  assert.throws(() => p1.write(a, {...record(a, 'q3', 'forged'), familyId: 'f2', childId: 'z'}), /Invalid record/)
  // A child ID unknown to the family is denied even with the right family.
  assert.throws(() => p1.read(device.open('f1', 'z')), /Access denied/)
})

test('unauthorized cross-child access within a family is denied by per-child grants and record scope', () => {
  const {device, repoFor} = world()
  const p1 = repoFor('p1'), p3 = repoFor('p3')
  const a = device.open('f1', 'a'); p1.write(a, record(a, 'private', 'a only'))
  assert.throws(() => p3.read(device.open('f1', 'a')), /Access denied/, 'co-parent has no grant for a')
  const b = device.open('f1', 'b')
  assert.deepEqual(p3.read(b), [])
  assert.throws(() => p3.export(b), /Access denied/, 'a read-write grant does not include export')
  assert.throws(() => p1.write(device.open('f1', 'a'), {...record(a, 'cross', 'meant for b'), childId: 'b'}), /Invalid record/)
})

test('a shared encounter needs a deliberate record per child, with independent observations and no sibling inference', () => {
  const {device, repoFor} = world()
  const repo = repoFor('p1')
  const a = device.open('f1', 'a'); repo.write(a, record(a, 'sunset-walk', 'a noticed the colours', 1, 'encounter'))
  const b = device.open('f1', 'b')
  assert.deepEqual(repo.read(b), [], 'joining the same walk does not copy anything to b')
  repo.write(b, record(b, 'sunset-walk', 'b noticed birds going home', 1, 'encounter'))
  const engineB = buildEngineContext(b, {familyId: 'f1', childId: 'b', band: '3-6'}, repo.read, () => b)
  assert.deepEqual(engineB.records.map(r => r.payload), ['b noticed birds going home'])
  repo.remove(b, 'sunset-walk', 1)
  const a2 = device.open('f1', 'a')
  assert.deepEqual(repo.read(a2).map(r => r.payload), ['a noticed the colours'], 'deleting b’s record leaves a’s')
})

test('consent withdrawal stops use for that child only; deletion stays possible; revoked or expired sessions stop everything', () => {
  const w = world()
  const repo = w.repoFor('p1')
  const a = w.device.open('f1', 'a'); repo.write(a, record(a, 'q', 'a'))
  const b = w.device.open('f1', 'b'); repo.write(b, record(b, 'q', 'b'))
  w.withdrawn.add('a')
  const a2 = w.device.open('f1', 'a')
  for (const op of [() => repo.read(a2), () => repo.export(a2), () => repo.write(a2, record(a2, 'q2', 'x'))]) assert.throws(op, /Access denied/)
  repo.remove(a2, 'q', 1)
  const b2 = w.device.open('f1', 'b')
  assert.equal(repo.read(b2).length, 1, 'the sibling is unaffected')
  w.sessions.p1.revoked = true
  assert.throws(() => repo.read(w.device.open('f1', 'b')), /Access denied/)
  w.sessions.p1.revoked = false; w.sessions.p1.expiresAt = 900
  assert.throws(() => repo.read(w.device.open('f1', 'b')), /Access denied/)
})

test('legacy migration assigns nothing by default and only what the parent selects, to the current child', () => {
  const legacy = [{id: 'old-1', links: []}, {id: 'old-2', links: ['old-1']}, {id: 'sample', links: [], syntheticSample: true}]
  const c = {familyId: 'f1', childId: 'a', generation: 7}
  assert.throws(() => planLegacyMigration(legacy, [], c, c, true, true), /Invalid selection/, 'no default ownership')
  assert.throws(() => planLegacyMigration(legacy, ['old-1'], c, c, true, false), /Access denied/, 'needs confirmation')
  assert.throws(() => planLegacyMigration(legacy, ['old-2'], c, c, true, true), /Invalid selection/, 'linked records move together')
  assert.throws(() => planLegacyMigration(legacy, ['sample'], c, c, true, true), /Invalid selection/, 'synthetic samples never become a child’s')
  assert.throws(() => planLegacyMigration(legacy, ['old-1'], c, {...c, childId: 'b'}, true, true), /Access denied/, 'stale destination')
  const plan = planLegacyMigration(legacy, ['old-1', 'old-2'], c, c, true, true)
  assert.deepEqual(plan, {scope: {familyId: 'f1', childId: 'a'}, legacyIds: ['old-1', 'old-2'], status: 'planned', preserveSource: true})
})

test('export and deletion are scoped to one child, confirmed, and current', () => {
  const {device, repoFor} = world()
  const repo = repoFor('p1')
  const a = device.open('f1', 'a'); repo.write(a, record(a, 'q', 'a'))
  const b = device.open('f1', 'b'); repo.write(b, record(b, 'q', 'b')); repo.write(b, record(b, 'r', 'b2'))
  const exported = repo.export(b)
  assert.ok(exported.every(r => r.childId === 'b') && exported.length === 2)
  assert.throws(() => planDataRight(b, 'export', exported, true, b, false), /Access denied/, 'needs confirmation')
  assert.throws(() => planDataRight(b, 'delete', exported, true, {...b, generation: b.generation + 1}, true), /Access denied/, 'stale context')
  assert.throws(() => planDataRight(b, 'delete', [...exported, record(a, 'q', 'a')], true, b, true), /Access denied/, 'mixed children')
  assert.equal(planDataRight(b, 'delete', exported, true, b, true).records.length, 2)
  assert.throws(() => repo.remove(b, 'q', 2), /Revision conflict/, 'deletion is revision-checked')
})

test('engine and AI context hold one child only, exclude private reflections, and the question engine reads no family data', () => {
  const {device, repoFor} = world()
  const repo = repoFor('p1')
  const a = device.open('f1', 'a')
  repo.write(a, record(a, 'q', 'why is the sky blue'))
  repo.write(a, record(a, 'r', 'a private thought', 1, 'reflection'))
  const summaries = [{familyId: 'f1', childId: 'a', kind: 'question', conceptIds: ['SCI-WE-004']}, {familyId: 'f1', childId: 'a', kind: 'reflection', conceptIds: []}]
  assert.deepEqual(projectEngineContext('inquiry', {familyId: 'f1', childId: 'a'}, summaries), [{kind: 'question', conceptIds: ['SCI-WE-004']}])
  assert.throws(() => projectEngineContext('inquiry', {familyId: 'f1', childId: 'a'}, [...summaries, {familyId: 'f1', childId: 'b', kind: 'question', conceptIds: []}]), /Context mismatch/)
  assert.throws(() => buildEngineContext(a, {familyId: 'f1', childId: 'b', band: '6-9'}, repo.read, () => a), /Context mismatch/)
  // The question engine takes only the typed words: the same question gives the same collection whichever child is active.
  const one = composeQuestionCollection('Why is the sky blue?', [], 'released')
  device.open('f1', 'c')
  assert.deepEqual(composeQuestionCollection('Why is the sky blue?', [], 'released'), one)
  assert.ok(!JSON.stringify(one).includes('private thought'))
})

test('media completion is accepted only for the child and tab that reserved it', () => {
  const c = {familyId: 'f1', childId: 'a', generation: 4}
  const reservation = {...c, objectId: 'o', recordId: 'r', expiresAt: 2000, maxBytes: 1000, mime: 'image/png'}
  assert.throws(() => validateMediaCompletion(reservation, {...c, childId: 'b'}, {bytes: 10, mime: 'image/png'}, 1000), /Invalid media completion/)
  assert.throws(() => validateMediaCompletion(reservation, {...c, generation: 5}, {bytes: 10, mime: 'image/png'}, 1000), /Invalid media completion/)
  assert.deepEqual(validateMediaCompletion(reservation, c, {bytes: 10, mime: 'image/png'}, 1000), {familyId: 'f1', childId: 'a', recordId: 'r', objectId: 'o'})
})
