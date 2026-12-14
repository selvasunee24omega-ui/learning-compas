import assert from 'node:assert/strict';
// Experimental provider boundary, not a semantic model. Never treat a proposed ID as verified meaning.
export function validateInterpretation(proposal,verifiedIds){
 if(!proposal||!['resolved','ambiguous','unknown'].includes(proposal.status))return {status:'unknown',conceptIds:[]};
 if(proposal.status!=='resolved')return {status:proposal.status,conceptIds:[]};
 if(!Array.isArray(proposal.conceptIds)||!proposal.conceptIds.length||proposal.conceptIds.some(id=>!verifiedIds.has(id))||typeof proposal.grounding!=='string'||!proposal.grounding.trim())return {status:'unknown',conceptIds:[]};
 return {status:'candidate',conceptIds:[...new Set(proposal.conceptIds)],grounding:proposal.grounding};
}
const ids=new Set(['fixture-hen-egg','fixture-dragonfly-egg']);
assert.equal(validateInterpretation({status:'ambiguous',conceptIds:['fixture-hen-egg']},ids).status,'ambiguous');
assert.equal(validateInterpretation({status:'resolved',conceptIds:['invented'],grounding:'test'},ids).status,'unknown');
assert.equal(validateInterpretation({status:'resolved',conceptIds:['fixture-dragonfly-egg'],grounding:'explicit dragonfly reference'},ids).status,'candidate');
assert.equal(validateInterpretation({status:'resolved',conceptIds:['fixture-hen-egg']},ids).status,'unknown');
console.log('Interpretation boundary controls passed; no semantic provider or accuracy claim.');
