import test from 'node:test'
import assert from 'node:assert/strict'
import { practices } from '../.inquiry-test/thinking-practices.js'
import { practiceRegistry, eligiblePracticeBranches, eligibleReviewedQuestions } from '../.inquiry-test/thinking-practice-registry.js'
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

const reviewed = {id:'synthetic-q1',conceptId:'synthetic-concept',branchId:'LTP-06:mechanisms',wording:'What changes?',purpose:'Explore a mechanism',prerequisiteIds:['p'],triggerIds:['t'],nonUseIds:['n']}
const questionContext = (extra={}) => ({context:context(),conceptId:'synthetic-concept',verifiedCatalogue:[reviewed],confirmedPrerequisiteIds:['p'],confirmedTriggerIds:['t'],excludedNonUseIds:['n'],...extra})
test('reviewed question projection requires exact concept and confirmed evidence',()=>{
  assert.deepEqual(eligibleReviewedQuestions(questionContext()),[reviewed])
  for(const extra of [{conceptId:'other'},{verifiedCatalogue:null},{confirmedPrerequisiteIds:[]},{confirmedTriggerIds:[]},{excludedNonUseIds:[]},{context:context({willing:false})},{context:context({intervention:'explanation'})}]) assert.deepEqual(eligibleReviewedQuestions(questionContext(extra)),[])
})
test('duplicate IDs and incomplete question metadata are excluded',()=>{
  for(const catalogue of [[reviewed,reviewed],[{...reviewed,triggerIds:[]}],[{...reviewed,nonUseIds:[]}],[{...reviewed,purpose:''}],[{...reviewed,branchId:'LTP-10:quiet-reflection'}]]) assert.deepEqual(eligibleReviewedQuestions(questionContext({verifiedCatalogue:catalogue})),[])
})
