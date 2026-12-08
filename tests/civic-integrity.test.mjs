import test from 'node:test'
import assert from 'node:assert/strict'
import { validCivicClaim } from '../.inquiry-test/question-led/civicIntegrity.js'
const base = {id:'fictional-1',kind:'fact',text:'A fictional council proposal exists.',scope:'Synthetic fixture',basis:'Synthetic document',source:'https://example.org/fixture',version:'1',civic:{role:'verified-fact',jurisdiction:'Fictional council',publishedOn:'2026-01-01',verifiedOn:'2026-01-02',reviewBy:'2026-01-10',sourceType:'primary',legislativeStatus:'proposal'}}
const check = (patch={}, claim={}) => validCivicClaim({...base,...claim,civic:{...base.civic,...patch}},'2026-01-05')
test('valid synthetic proposal',()=>assert.equal(check(),true))
test('reject expired, future and impossible dates',()=>{for(const patch of [{reviewBy:'2026-01-04'},{verifiedOn:'2026-01-06'},{publishedOn:'2026-02-30'}]) assert.equal(check(patch),false)})
test('reject unknown status and missing attribution',()=>{assert.equal(check({legislativeStatus:'rumour'}),false);assert.equal(check({role:'allegation'},{kind:'interpretation',limitation:'Unverified'}),false)})
test('allegation cannot be presented as fact',()=>assert.equal(check({role:'allegation',attribution:'Fictional speaker'},{limitation:'Unverified'}),false))
test('attributed allegation with explicit uncertainty',()=>assert.equal(check({role:'allegation',attribution:'Fictional speaker'},{kind:'interpretation',limitation:'Unverified'}),true))
test('legacy claim cannot enter civic freshness gate',()=>assert.equal(validCivicClaim({...base,civic:undefined},'2026-01-05'),false))

import { trustedKnowledge } from '../.inquiry-test/question-led/trustedKnowledge.js'
const question = 'Synthetic council question'
const pack = claims => ({version:'fixture',offerings:[{status:'approved',conceptId:'fixture',band:'6-9',terms:[question],resourceIds:['r']}],resources:[{id:'r',status:'approved',safe:true,rights:'original',language:'en',bands:['6-9'],source:base.source,detail:{claims,knowledge:'Must not fall back'}}]})
test('trusted retrieval rejects expired civic claims without fallback',()=>{
 assert.equal(trustedKnowledge(question,pack([base]),true,'2026-01-05').kind,'answer')
 assert.equal(trustedKnowledge(question,pack([base]),true,'2026-01-11').kind,'gap')
 assert.equal(trustedKnowledge(question,pack([{...base,civic:null}]),true,'2026-01-05').kind,'gap')
 assert.equal(trustedKnowledge(question,pack([base]),false,'2026-01-05').kind,'pause')
})

test('declared current affairs cannot use legacy or unmarked claims',()=>{
 const p=pack([base]); const r=p.resources[0]; r.detail.knowledgeMode='current-affairs';
 assert.equal(trustedKnowledge(question,p,true,'2026-01-05').kind,'answer');
 r.detail.claims=[{...base,civic:undefined}];
 assert.equal(trustedKnowledge(question,p,true,'2026-01-05').kind,'gap');
 delete r.detail.claims;
 assert.equal(trustedKnowledge(question,p,true,'2026-01-05').kind,'gap');
})

import { resourceKnowledge } from '../.inquiry-test/question-led/trustedKnowledge.js'
test('direct resource retrieval also rejects expired and unmarked current affairs',()=>{
 const p=pack([base]); const r=p.resources[0]; r.detail.knowledgeMode='current-affairs';
 assert.equal(resourceKnowledge(r,p,true,'2026-01-05').kind,'answer');
 assert.equal(resourceKnowledge(r,p,true,'2026-01-11').kind,'gap');
 delete r.detail.claims;
 assert.equal(resourceKnowledge(r,p,true,'2026-01-05').kind,'gap');
 assert.equal(resourceKnowledge(r,p,false,'2026-01-05').kind,'pause');
})

test('expired civic claims explain the review gap',()=>{
 const p=pack([base]);
 for(const result of [trustedKnowledge(question,p,true,'2026-01-11'),resourceKnowledge(p.resources[0],p,true,'2026-01-11')]){
 assert.equal(result.kind,'gap'); assert.match(result.message,/renewed review/);
 }
})

test('fictional party labels do not alter structural evidence standards',()=>{
 for(const party of ['Fictional Party A','Fictional Party B']){
  const claim={...base,text:party+' proposed a measure.',civic:{...base.civic,attribution:party}};
  assert.equal(validCivicClaim(claim,'2026-01-05'),true);
  assert.equal(validCivicClaim(claim,'2026-01-11'),false);
  assert.equal(validCivicClaim({...claim,civic:{...claim.civic,role:'allegation'}},'2026-01-05'),false);
 }
});
test('unresolved competing accounts require explicit uncertainty',()=>{
 const claim={...base,kind:'interpretation',text:'Two fictional accounts disagree.',limitation:'The available evidence does not resolve the disagreement.',civic:{...base.civic,role:'unresolved'}};
 assert.equal(validCivicClaim(claim,'2026-01-05'),true);
 assert.equal(validCivicClaim({...claim,limitation:undefined},'2026-01-05'),false);
 assert.equal(validCivicClaim({...claim,kind:'fact'},'2026-01-05'),false);
});
test('ambiguous reviewed concept matches abstain instead of choosing a side',()=>{
 const p=pack([base]);
 p.offerings.push({...p.offerings[0],conceptId:'other-fixture'});
 assert.equal(trustedKnowledge(question,p,true,'2026-01-05').kind,'gap');
});
