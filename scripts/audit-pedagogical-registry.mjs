import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const registry=JSON.parse(readFileSync(new URL('../content/staging/pedagogical-intelligence-baseline.json',import.meta.url),'utf8'));
const branches=new Map(registry.practices.flatMap(p=>p.branches.map(b=>[b.auditKey,{practice:p.id,purpose:b.purpose}])));
assert.equal(registry.constructs.length,10);
assert.equal(registry.practices.length,11);
assert.equal(branches.size,58);
assert.equal(new Set(registry.practices.map(p=>p.id)).size,11);
for(const p of registry.practices)for(const b of p.branches){assert.ok(b.auditKey.startsWith(p.id+'-'));assert.ok(b.purpose.trim());}
export function auditQuestion(record,verifiedConceptIds){
 const errors=[];
 if(!record.questionId||!record.version)errors.push('identity');
 if(!Array.isArray(record.conceptIds)||!record.conceptIds.length||record.conceptIds.some(id=>!verifiedConceptIds.has(id)))errors.push('concept grounding');
 if(!Array.isArray(record.branchKeys)||!record.branchKeys.length||record.branchKeys.some(k=>!branches.has(k)||!record.practiceIds?.includes(branches.get(k).practice)))errors.push('branch grounding');
 if(!['world','thinking','self'].includes(record.inquiryDirection))errors.push('direction');
 if(!record.purpose||!record.provenance||!record.founderDecision)errors.push('traceability');
 if(!Array.isArray(record.promptVariants)||!record.promptVariants.length||record.promptVariants.some(p=>typeof p!=='string'||!p.trim().endsWith('?')))errors.push('question form');
 if(record.editorialStatus!=='approved')errors.push('editorial gate');
 return errors;
}
const fixture={questionId:'synthetic-test',version:'test',conceptIds:['fixture-concept'],practiceIds:['LTP-06'],branchKeys:['LTP-06-B03'],inquiryDirection:'world',purpose:'mechanism',provenance:'synthetic test only',founderDecision:'fixture',promptVariants:['How does this work?'],editorialStatus:'approved'};
assert.deepEqual(auditQuestion(fixture,new Set(['fixture-concept'])),[]);
assert.ok(auditQuestion({...fixture,branchKeys:['LTP-99-B01']},new Set(['fixture-concept'])).includes('branch grounding'));
assert.ok(auditQuestion(fixture,new Set()).includes('concept grounding'));
assert.ok(auditQuestion({...fixture,editorialStatus:'draft'},new Set(['fixture-concept'])).includes('editorial gate'));
console.log(JSON.stringify({constructs:10,practices:11,branches:58,structuralControls:'passed',limitation:'Metadata checks only; no semantic or editorial validation. Synthetic fixture not release content.'}));
