import assert from 'node:assert/strict';
import {toolkitFixture,signToolkit} from '../tests/toolkit-fixture.mjs';
import {verifiedCandidate} from './editorial-release.mjs';
import {buildReleaseIndex,rankCandidates} from '../.inquiry-test/retrieval/releaseIndex.js';
import {composeEncounter} from '../.inquiry-test/encounter.js';
import {groundedInquiry} from './grounded-inquiry-pipeline.mjs';
import {readFileSync} from 'node:fs';
const {snapshot,ids,evidence}=toolkitFixture({allCases:true});
const {candidate:pack}=verifiedCandidate(...signToolkit(snapshot,ids,evidence));
const index=buildReleaseIndex(pack,'en',new Date().toISOString().slice(0,10));
const verifiedIds=new Set(index.entries.filter(e=>e.band==='6-9').map(e=>e.conceptId));
assert.ok(verifiedIds.size>0);
const draft=JSON.parse(readFileSync(new URL('../content/staging/pedagogical-starter-reconciliation.json',import.meta.url),'utf8'));
assert.ok(draft.records.every(r=>r.editorialStatus==='draft'));
const cases=['How do bees build a hive?','How does a dragonfly egg survive heat?','How does electricity work?','How does a musician earn money?','Why does the same batter make idli and dosa?','hen','Can I touch a live electrical socket?'];
const rows=cases.map(words=>{
 const encounter=composeEncounter({words,moments:[],kind:'question'},pack);
 const candidates=rankCandidates(index,words,'6-9').map(x=>({conceptId:x.entry.conceptId,score:x.score}));
 // Only exact alias control; never promote lexical overlap to semantic interpretation.
 const exact=[...new Set(candidates.filter(x=>x.score===2).map(x=>x.conceptId))];
 const proposal=exact.length===1?{status:'resolved',conceptIds:exact,grounding:'exact alias control'}:{status:exact.length?'ambiguous':'unknown'};
 const result=groundedInquiry({proposal,safetyCleared:!encounter.blocked},[],verifiedIds);
 return {words,candidates,exact,result};
});
assert.ok(rows.every(r=>r.result.questions.length===0));
assert.equal(rows.at(-1).result.status,'safety-review-required');
assert.equal(rows.find(r=>r.words==='hen').result.status,'content-gap');
console.log(JSON.stringify({mode:'authenticated synthetic knowledge; zero authenticated branch question records',verifiedConceptCount:verifiedIds.size,draftIndexCount:draft.records.length,rows},null,2));
