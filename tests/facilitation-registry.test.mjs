import test from 'node:test'
import assert from 'node:assert/strict'
import { facilitationQuestions, facilitationBranches, practiceBranchFor, selectFacilitation } from '../.inquiry-test/facilitation.js'
import { practiceRegistry } from '../.inquiry-test/thinking-practice-registry.js'
import { composeEncounter } from '../.inquiry-test/encounter.js'

const branches = new Set(Object.values(practiceRegistry).flatMap(p => p.branches.map(b => b.id)))

test('every authored move is bound to an approved branch of its own practice', () => {
  assert.deepEqual(Object.keys(facilitationBranches).sort(), Object.keys(facilitationQuestions).sort())
  for (const [move, branch] of Object.entries(facilitationBranches)) {
    assert.ok(branches.has(branch), branch)
    assert.ok(branch.startsWith(facilitationQuestions[move].practice + ':'), move)
    assert.ok(!branch.startsWith('LTP-10:'), 'private reflection is never a facilitation move')
  }
})

test('registry gate passes only with explicit safety and willingness', () => {
  for (const move of Object.keys(facilitationBranches)) {
    assert.equal(practiceBranchFor(move, {safe:true, willing:true}), facilitationBranches[move])
    for (const evidence of [{safe:false, willing:true}, {safe:true, willing:false}, {safe:undefined, willing:true}, {}])
      assert.equal(practiceBranchFor(move, evidence), null)
  }
})

test('selected questions stay unchanged and never expose branch IDs to parents', () => {
  const decision = selectFacilitation({response:'I think the sun goes to sleep because it gets dark', narrative:'The sky got dark early in winter', eveningSky:true, used:new Set(), refine:false})
  assert.equal(decision.kind, 'question')
  const moment = composeEncounter({words:'The evening sky changed and the sunset moved.', kind:'observation', moments:[], thinkTogether:{response:'I think the sun goes to sleep because it gets dark'}})
  const text = JSON.stringify(moment.invitation ?? {})
  assert.match(moment.invitation.id, /^think-/)
  assert.doesNotMatch(text, /LTP-/)
})
