import assert from 'node:assert/strict';
import {validateInterpretation} from './inquiry-interpretation-contract.mjs';
import {composeBranchQuestions} from './branch-grounded-composer.mjs';
// Caller must authenticate inputs and perform encounter safety routing before calling.
export function groundedInquiry({proposal,availableEvidence=[],safetyCleared=false},records,verifiedIds){
 if(safetyCleared!==true)return {status:'safety-review-required',questions:[],held:[]};
 const interpretation=validateInterpretation(proposal,verifiedIds);
 if(interpretation.status!=='candidate')return {...interpretation,questions:[],held:[]};
 const output=composeBranchQuestions({conceptIds:interpretation.conceptIds,availableEvidence},records,verifiedIds);
 return {status:output.questions.length?'candidate-questions':'content-gap',interpretation,...output};
}
const ids=new Set(['fixture-dragonfly-egg','fixture-hen-egg']);
const record={questionId:'fixture-d1',version:'synthetic',conceptIds:['fixture-dragonfly-egg'],practiceIds:['LTP-06'],branchKeys:['LTP-06-B02'],inquiryDirection:'world',purpose:'structure and function',provenance:'synthetic control',founderDecision:'test only',promptVariants:['How might an egg covering help protect what is inside?'],editorialStatus:'approved',requiredEvidence:['egg-covering-model'],safetyReviewed:true,privacyReviewed:true};
const proposal={status:'resolved',conceptIds:['fixture-dragonfly-egg'],grounding:'synthetic supplied interpretation'};
assert.equal(groundedInquiry({proposal},[record],ids).status,'safety-review-required');
assert.equal(groundedInquiry({proposal,safetyCleared:true},[record],ids).status,'content-gap');
const result=groundedInquiry({proposal,safetyCleared:true,availableEvidence:['egg-covering-model']},[record],ids);
assert.equal(result.questions.length,1);
assert.equal(groundedInquiry({proposal:{status:'ambiguous'},safetyCleared:true},[record],ids).questions.length,0);
assert.equal(groundedInquiry({proposal:{...proposal,conceptIds:['fixture-hen-egg']},safetyCleared:true},[record],ids).questions.length,0);
console.log(JSON.stringify({mode:'synthetic integration controls',result},null,2));
