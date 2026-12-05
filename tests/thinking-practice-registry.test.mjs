import test from 'node:test'
import assert from 'node:assert/strict'
import { practices } from '../.inquiry-test/thinking-practices.js'
import { practiceRegistry, eligiblePracticeBranches } from '../.inquiry-test/thinking-practice-registry.js'
test('registry covers existing practice IDs and all 58 approved branches', () => {
  assert.deepEqual(Object.keys(practiceRegistry).sort(), Object.keys(practices).sort())
  const ids = []
  for (const [id, entry] of Object.entries(practiceRegistry)) {
    for (const field of ['purpose','trigger','readiness','nonUse']) assert.ok(entry[field].trim())
    for (const branch of entry.branches) {
      assert.ok(branch.id.startsWith(id + ':'))
      assert.ok(branch.label.trim())
      ids.push(branch.id)
    }
  }
  assert.equal(ids.length,58)
  assert.equal(new Set(ids).size,ids.length)
})

const candidate = (branchId, extra={}) => ({branchId,contextConfirmed:true,prerequisitesConfirmed:true,nonUseExcluded:true,...extra})
const context = (extra={}) => ({intervention:'question',willing:true,safe:true,candidates:[candidate('LTP-06:mechanisms'),candidate('LTP-05:analogy-and-limits')],...extra})
test('multiple confirmed branches can intersect without mandatory sequence',()=>{
  assert.deepEqual(eligiblePracticeBranches(context()),['LTP-06:mechanisms','LTP-05:analogy-and-limits'])
})
test('non-question interventions, refusal and safety suppress question candidates',()=>{
  for(const intervention of ['explanation','demonstration','listen','pause','safety','vocabulary']) assert.deepEqual(eligiblePracticeBranches(context({intervention})),[])
  for(const extra of [{willing:false},{safe:false},{willing:undefined}]) assert.deepEqual(eligiblePracticeBranches(context(extra)),[])
})
test('missing evidence, conflicting evidence, unknown IDs and private reflection fail closed',()=>{
  const candidates=[candidate('LTP-06:mechanisms'),candidate('LTP-06:mechanisms',{nonUseExcluded:false}),candidate('LTP-05:analogy-and-limits',{prerequisitesConfirmed:undefined}),candidate('LTP-07:evidence',{contextConfirmed:false}),candidate('LTP-10:quiet-reflection'),candidate('unknown'),candidate('LTP-01:patterns'),candidate('LTP-01:patterns')]
  assert.deepEqual(eligiblePracticeBranches(context({candidates})),['LTP-01:patterns'])
})
