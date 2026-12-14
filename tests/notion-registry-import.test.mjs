import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync,mkdtempSync,writeFileSync,cpSync,mkdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {registryDraftConcepts} from '../.inquiry-test/question-led/draftKnowledge.js'
import {composeQuestionCollection} from '../.inquiry-test/question-led/questionCollection.js'

const script = new URL('../scripts/import-notion-registry.mjs', import.meta.url).pathname
const registry = JSON.parse(readFileSync(new URL('../content/staging/notion-inquiry-registry.json', import.meta.url)))

test('staged registry matches the Notion snapshots exactly', () => {
  assert.doesNotThrow(() => execFileSync('node', [script, '--check'], {stdio:'pipe'}))
})

test('every imported record is draft, sourced, valid and unique', () => {
  assert.equal(registry.status, 'draft')
  assert.equal(registry.records.length, registry.pages.reduce((n, p) => n + p.rows, 0))
  const ids = new Set()
  for (const r of registry.records) {
    assert.equal(r.status, 'draft')
    assert.match(r.conceptId, /^(art:ART-SUB-\d{3}-\d{2}|(music|movement):CAND-(MUS|MOV)-\d{3}\/[a-z0-9-]+)$/)
    assert.equal(r.idStatus, r.conceptId.startsWith('art:') ? 'atlas-subkey' : 'review-local')
    assert.match(r.practice, /^LTP-(0[1-9]|1[01])$/)
    assert.match(r.question, /^[A-Z][^?!]*\?$/)
    assert.match(r.source, /^https:\/\/app\.notion\.com\//)
    assert.ok(!ids.has(r.conceptId)); ids.add(r.conceptId)
  }
})

test('a snapshot with a missing row fails instead of importing silently', () => {
  const root = mkdtempSync(join(tmpdir(), 'llc-import-'))
  mkdirSync(join(root, 'scripts')); mkdirSync(join(root, 'content', 'source', 'notion'), {recursive:true}); mkdirSync(join(root, 'content', 'staging'), {recursive:true})
  cpSync(script, join(root, 'scripts', 'import-notion-registry.mjs'))
  const src = new URL('../content/source/notion/r2.2-b2c-texture-space-composition-drawing.md', import.meta.url)
  const lines = readFileSync(src, 'utf8').split('\n')
  writeFileSync(join(root, 'content', 'source', 'notion', 'page.md'), lines.filter((l, i) => i !== lines.findIndex(x => x.startsWith('| ART-SUB-'))).join('\n'))
  assert.throws(() => execFileSync('node', [join(root, 'scripts', 'import-notion-registry.mjs')], {stdio:'pipe'}))
})

test('registry concepts reach draft preview only, with the authored question first', () => {
  const concepts = registryDraftConcepts(registry)
  assert.equal(composeQuestionCollection('How do I draw a silhouette?', concepts, 'released').status, 'gap')
  const r = composeQuestionCollection('How do I draw a silhouette?', concepts, 'draft-preview')
  assert.equal(r.status, 'collection')
  assert.equal(r.questions[0].origin, 'authored')
  assert.equal(r.questions[0].prompt, 'Which details can you recognize from its outline?')
  assert.equal(r.parent.tryTogether, 'Observe a dark cutout')
})

test('everyday verbs do not resolve to an arts sense (study, process, reading)', () => {
  const concepts = registryDraftConcepts(registry)
  for (const words of ['Why do we study insects and animals?', 'What is the process of making bread?', 'Why do we like reading stories?'])
    assert.notEqual(composeQuestionCollection(words, concepts, 'draft-preview').status, 'collection', words)
})

test('music and movement keep review-local IDs under existing parents only', () => {
  const music = registry.records.filter(r => r.conceptId.startsWith('music:'))
  const movement = registry.records.filter(r => r.conceptId.startsWith('movement:'))
  assert.equal(music.length, 79)
  assert.equal(new Set(music.map(r => r.parent)).size, 17)
  assert.equal(movement.length, 35)
  for (const r of [...music, ...movement]) assert.match(r.parent, /^CAND-(MUS|MOV)-\d{3}$/)
})
