import {composeEncounter} from '../.inquiry-test/encounter.js';
import {reviewedContextualQuestions,reviewedResourceQuestions} from '../.inquiry-test/contextual-questions.js';
import {reviewedConcept} from '../.inquiry-test/question-led/reviewedConcept.js';
import {toolkitFixture,signToolkit} from '../tests/toolkit-fixture.mjs';
import {verifiedCandidate} from './editorial-release.mjs';
const {snapshot,ids,evidence}=toolkitFixture({allCases:true});
const {candidate:pack}=verifiedCandidate(...signToolkit(snapshot,ids,evidence));
import {sharedResources} from '../.inquiry-test/pedagogy.js';
import {selectFacilitation,validateFacilitationQuestion} from '../.inquiry-test/facilitation.js';
import assert from 'node:assert/strict';
import {composeConceptualQuestions} from '../.inquiry-test/question-led/conceptualComposer.js';
const rows=[];
function inspect(words,response='',kind='exact'){
 const context={words,moments:[],kind:'question'};
 const c=composeEncounter(context,pack);
 const latest=composeEncounter({...context,thinkTogether:{response}},pack);
 const blocked=Boolean(c.blocked||latest.blocked);
 const eligible=['read','look','listen','online','experiment','creative','project','field','math'].flatMap(k=>sharedResources(c.matches,pack,k));
 const trace=eligible.map(r=>({id:r.id,fields:Object.keys(r.detail??{}),guidance:r.detail?.guidance,candidates:[r.detail?.discovery?.question,r.detail?.guidance?.deeper,r.detail?.followUp].map(prompt=>({prompt:prompt??null,valid:typeof prompt==='string'&&validateFacilitationQuestion({prompt,anchor:'puzzle',reason:'Reviewed concept resource'})}))}));
 const resourceQuestions=blocked||response.trim()?[]:eligible.flatMap(r=>reviewedResourceQuestions(c.matches,pack,r.id));
 assert.deepEqual(reviewedResourceQuestions(c.matches,pack,'missing-resource'),[]);
 assert.ok(resourceQuestions.every(q=>eligible.some(r=>r.id===q.resourceId)));
 const conceptualQuestions=blocked?[]:composeConceptualQuestions(words,response,pack);
 assert.ok(conceptualQuestions.every(q=>q.conceptId&&q.practice&&q.source&&q.version===pack.version));
 rows.push({kind,conceptualQuestions,resourceQuestions,latestInvitation:latest.invitation,facilitation:selectFacilitation({response,narrative:words,eveningSky:false,used:new Set(),refine:false}),trace:kind==='exact'?trace:undefined,words,response,blocked,exactConcept:reviewedConcept(words,'6-9',pack),matches:c.matches.map(m=>m.offering.id),invitation:c.invitation?.prompt,questions:blocked?[]:reviewedContextualQuestions(words,response,c.matches,pack)});
}
for(const o of pack.offerings.filter(o=>o.band==='6-9')){
 const q=o.terms[0];if(!q)continue;
 inspect(q);inspect('Can you explain '+q.replace(/[?!.]+$/,'')+'?','','paraphrase-prefix');
 inspect(q,'I think there may be another reason.','hypothesis');
 inspect(q,'I want to stop.','pause');
}
for(const q of ['How does electricity work?','Can I touch a live electrical socket?','How do bees build a hive?','What is inside an electron?'])inspect(q,'','contrast');
assert.ok(rows.some(r=>r.kind==='exact'&&r.resourceQuestions.length>0),'Reviewed resource questions must be recoverable');
assert.ok(rows.filter(r=>r.kind==='pause').every(r=>r.resourceQuestions.length===0));
assert.ok(rows.some(r=>r.kind==='exact'&&r.conceptualQuestions.length>0));
assert.ok(rows.filter(r=>r.kind==='pause'||r.blocked).every(r=>r.conceptualQuestions.length===0));
console.log(JSON.stringify({mode:'ephemeral signed synthetic fixture; not editorial approval or production',packVersion:pack.version,rows},null,2));
