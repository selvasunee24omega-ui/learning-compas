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
import {composeRelationshipQuestions} from '../.inquiry-test/question-led/relationshipComposer.js';
const relationships=[
 {id:'fixture:egg',conceptId:'gic-002:egg-structure',band:'6-9',terms:['hen','egg','eggshell'],source:'Synthetic test only',status:'approved',subject:'eggshell',factor:'shell shape',outcome:'shell strength',kind:'influence'},
 {id:'fixture:ant',conceptId:'gic-004:ant-load',band:'6-9',terms:['ant','ants'],source:'Synthetic test only',status:'approved',subject:'ants',factor:'load size',outcome:'ant movement',kind:'influence'},
 {id:'fixture:light',conceptId:'gic-006:thunder',band:'6-9',terms:['lightning','thunder'],source:'Synthetic test only',status:'approved',subject:'storm',factor:'light',outcome:'sound',kind:'comparison'}
];
for(const r of relationships){
 const q=r.terms[0];
 assert.ok(composeRelationshipQuestions(q,pack,[r],true).length>0);
 assert.deepEqual(composeRelationshipQuestions(q,pack,[{...r,status:'draft'}],true),[]);
 assert.deepEqual(composeRelationshipQuestions(q,pack,[{...r,conceptId:'wrong'}],true),[]);
 assert.deepEqual(composeRelationshipQuestions(q,pack,[r],false),[]);
}
import {graphInquiry} from '../.inquiry-test/question-led/graphInquiry.js';
const edge={from:'gic-002:egg-structure',to:'gic-006:thunder',relation:'related',source:'Synthetic graph plumbing test only; not a pedagogical relationship',status:'approved',releaseVersion:pack.version};
const today=new Date().toISOString().slice(0,10);
const graphControl=graphInquiry('hen',pack,[edge],true,today);
assert.equal(graphControl.length,1);
assert.equal(graphControl[0].relatedConceptId,edge.to);
for(const invalid of [{...edge,status:'draft'},{...edge,releaseVersion:'wrong'},{...edge,to:'missing'},{...edge,source:''}])assert.deepEqual(graphInquiry('hen',pack,[invalid],true,today),[]);
assert.deepEqual(graphInquiry('hen',pack,[edge],false,today),[]);
assert.deepEqual(graphInquiry('hen',pack,[edge],true,'invalid'),[]);
assert.deepEqual(graphInquiry('Can I touch a live electrical socket?',pack,[edge],true,today),[]);
import {founderInquiry} from '../.inquiry-test/question-led/founderInquiry.js';
const unified=founderInquiry({words:'hen',willing:true,resourceId:'gic-002:arch',asOf:today},pack,relationships,[edge]);
assert.equal(unified.status,'candidate');
assert.ok(unified.relationships.length&&unified.resource.length&&unified.conceptual.length);
assert.equal(founderInquiry({words:'hen',willing:false,asOf:today},pack).status,'pause');
assert.equal(founderInquiry({words:'hen',response:'I think it is strong',willing:true,asOf:today},pack).status,'follow-up-unvalidated');
assert.equal(founderInquiry({words:'Can I touch a live electrical socket?',willing:true,asOf:today},pack).status,'safety');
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
 const relationshipQuestions=blocked||response.trim()?[]:composeRelationshipQuestions(words,pack,relationships,true);
 rows.push({kind,relationshipQuestions,conceptualQuestions,resourceQuestions,latestInvitation:latest.invitation,facilitation:selectFacilitation({response,narrative:words,eveningSky:false,used:new Set(),refine:false}),trace:kind==='exact'?trace:undefined,words,response,blocked,exactConcept:reviewedConcept(words,'6-9',pack),matches:c.matches.map(m=>m.offering.id),invitation:c.invitation?.prompt,questions:blocked?[]:reviewedContextualQuestions(words,response,c.matches,pack)});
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
console.log(JSON.stringify({mode:'ephemeral signed synthetic fixture; not editorial approval or production',packVersion:pack.version,graphControl,unified,rows},null,2));
