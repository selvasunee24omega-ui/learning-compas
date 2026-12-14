import assert from 'node:assert/strict';
import {auditQuestion} from './audit-pedagogical-registry.mjs';
// Diagnostic only: caller must authenticate concept IDs and question records together.
export function composeBranchQuestions({conceptIds,availableEvidence=[]},records,verifiedConceptIds){
 const concepts=new Set(conceptIds.filter(id=>verifiedConceptIds.has(id)));
 const evidence=new Set(availableEvidence);
 const questions=[],held=[];
 for(const record of records){
  if(!Array.isArray(record.conceptIds)||!record.conceptIds.some(id=>concepts.has(id)))continue;
  const errors=auditQuestion(record,verifiedConceptIds);
  if(record.conceptIds.some(id=>!concepts.has(id)))errors.push('unresolved contextual concept');
  if(!Array.isArray(record.requiredEvidence)||record.requiredEvidence.some(id=>!evidence.has(id)))errors.push('missing contextual evidence');
  if(record.safetyReviewed!==true||record.privacyReviewed!==true)errors.push('safety/privacy review');
  if(errors.length){held.push({id:record.questionId,errors});continue}
  for(const prompt of record.promptVariants)if(!questions.some(q=>q.prompt===prompt))questions.push({prompt,questionId:record.questionId,branchKeys:record.branchKeys,conceptIds:record.conceptIds,purpose:record.purpose,provenance:record.provenance});
 }
 return {questions,held};
}
const fixture=(id,branch,prompt,requiredEvidence=[])=>({questionId:id,version:'synthetic',conceptIds:['fixture-equal-groups'],practiceIds:[branch.slice(0,6)],branchKeys:[branch],inquiryDirection:'world',purpose:'synthetic branch control',provenance:'synthetic only',founderDecision:'test fixture',promptVariants:[prompt],editorialStatus:'approved',requiredEvidence,safetyReviewed:true,privacyReviewed:true});
const records=[fixture('a','LTP-07-B04','How could we check that each group has the same number?'),fixture('b','LTP-04-B01','What other ways could we arrange twelve counters?'),fixture('c','LTP-01-B04','What differs between these two arrangements?',['two-arrangements']),{...fixture('d','LTP-06-B03','How does this work?'),editorialStatus:'draft'}];
const ids=new Set(['fixture-equal-groups']);
const result=composeBranchQuestions({conceptIds:[...ids]},records,ids);
assert.equal(result.questions.length,2);assert.equal(result.held.length,2);
assert.equal(composeBranchQuestions({conceptIds:[...ids],availableEvidence:['two-arrangements']},records,ids).questions.length,3);
assert.equal(composeBranchQuestions({conceptIds:['unknown']},records,ids).questions.length,0);
console.log(JSON.stringify({mode:'synthetic authored controls only',result},null,2));
