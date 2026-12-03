import test from 'node:test'
import assert from 'node:assert/strict'
import {validClaim,validClaims,claimKinds,knowledgeGap} from '../.inquiry-test/question-led/epistemicIntegrity.js'
import {trustedKnowledge} from '../.inquiry-test/question-led/trustedKnowledge.js'
const claim={id:'test:1',kind:'fact',text:'Synthetic claim.',scope:'Synthetic test only.',basis:'Fixture',source:'https://example.org/evidence',version:'1'}
test('all knowledge kinds retain their distinct classification',()=>{
 for(const kind of claimKinds) assert.equal(validClaim({...claim,kind,limitation:'Fixture limitation',perspectives:[{position:'A',basis:'A basis',source:claim.source},{position:'B',basis:'B basis',source:claim.source}]}),true,kind)
})
test('reject missing source, limitations, duplicate ids and unsupported contested metadata',()=>{
 for(const c of [{...claim,source:''},{...claim,source:'https://user:password@example.org'},{...claim,kind:'model'},{...claim,kind:'contested'},{...claim,supersedes:claim.id}]) assert.equal(validClaim(c),false)
 assert.equal(validClaims([claim,claim]),false)
})
const question='Synthetic question'
const resource={id:'r',status:'approved',safe:true,rights:'original',language:'en',bands:['6-9'],source:claim.source,detail:{knowledge:'Legacy fixture'}}
const pack={version:'test',resources:[resource],offerings:[{status:'approved',conceptId:'test',band:'6-9',terms:[question],resourceIds:['r']}]}
test('structured claims preferred; malformed claims never fall back to legacy text',()=>{
 const withClaims=claims=>({...pack,resources:[{...resource,detail:{...resource.detail,claims}}]})
 assert.equal(trustedKnowledge(question,withClaims([claim]),true).integrity,'structured')
 assert.equal(trustedKnowledge(question,withClaims([claim]),true).text,claim.text)
 assert.equal(trustedKnowledge(question,withClaims([{...claim,source:''}]),true).kind,'gap')
 assert.equal(trustedKnowledge(question,pack,true).integrity,'legacy')
 assert.equal(trustedKnowledge(question,null,true).kind,'gap')
 assert.equal(trustedKnowledge(question,pack,false).kind,'pause')
 assert.equal(knowledgeGap.kind,'application-gap')
})

import {revisionHistory} from '../.inquiry-test/question-led/epistemicIntegrity.js'
test('corrections preserve original claims and expose only current versions',()=>{
 const replacement={...claim,id:'test:2',version:'2',supersedes:claim.id,text:'Corrected fixture'}
 const revision={previousId:claim.id,replacementId:replacement.id,reason:'Correct a fixture',kind:'correction',source:claim.source,date:'2026-12-03'}
 const result=revisionHistory([claim,replacement],[revision])
 assert.equal(result.kind,'valid')
 assert.deepEqual(result.active,[replacement])
 assert.deepEqual(result.historical,[claim])
 assert.equal(revisionHistory([claim,replacement],[]).kind,'invalid')
 assert.equal(revisionHistory([claim,replacement],[{...revision,reason:''}]).kind,'invalid')
 assert.equal(revisionHistory([claim,replacement],[revision,revision]).kind,'invalid')
 assert.equal(revisionHistory([{...claim,supersedes:replacement.id},replacement],[revision,{...revision,previousId:replacement.id,replacementId:claim.id}]).kind,'invalid')
})

test('trusted retrieval excludes superseded claims and rejects undocumented replacements',()=>{
 const replacement={...claim,id:'test:2',version:'2',supersedes:claim.id,text:'Current fixture'}
 const revision={previousId:claim.id,replacementId:replacement.id,reason:'Correction',kind:'correction',source:claim.source,date:'2026-12-03'}
 const fixture=claimRevisions=>({...pack,resources:[{...resource,detail:{...resource.detail,claims:[claim,replacement],claimRevisions}}]})
 const result=trustedKnowledge(question,fixture([revision]),true)
 assert.equal(result.kind,'answer')
 assert.equal(result.text,replacement.text)
 assert.deepEqual(result.claims,[replacement])
 assert.deepEqual(result.revisions,[revision])
 assert.equal(trustedKnowledge(question,fixture([]),true).kind,'gap')
})
