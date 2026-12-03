import {test} from 'node:test'
import assert from 'node:assert/strict'
import {generateKeyPairSync,createHash,sign} from 'node:crypto'
import {verifiedCandidate,verifyRollback} from '../scripts/editorial-release.mjs'
test('expression candidate binds exact snapshot and trusted reviewer; withdrawal blocks rollback',()=>{
 const {privateKey,publicKey}=generateKeyPairSync('ed25519')
 const key=publicKey.export({type:'spki',format:'pem'})
 const hash=x=>createHash('sha256').update(x).digest('hex')
 const snapshot=Buffer.from(JSON.stringify({kind:'expression-v1',records:[{id:'fixture',form:'sound-9',tags:['story'],materials:[],ageBand:'6-9',review:'draft',prompt:'Tap a story.',reason:'Synthetic',source:'Synthetic'}]}))
 const review=Buffer.from(JSON.stringify({snapshotSha256:hash(snapshot),reviewer:'Synthetic',rationale:'Test only',approvedIds:['fixture'],resourceEvidence:{fixture:{source:'test',rights:'test',safety:'test',access:'test'}}}))
 const signature=sign(null,review,privateKey)
 const args=[snapshot,review,key,signature,hash(key)]
 const result=verifiedCandidate(...args)
 assert.equal(result.candidate.expressions[0].review,'approved')
 assert.throws(()=>verifiedCandidate(Buffer.concat([snapshot,Buffer.from(' ')]),...args.slice(1)))
 assert.throws(()=>verifiedCandidate(...args.slice(0,4),'wrong'))
 assert.throws(()=>verifiedCandidate(snapshot,review,key,Buffer.alloc(signature.length),hash(key)))
 assert.throws(()=>verifyRollback(result.digest,result.body,args,new Set(['fixture'])),/withdrawn/)
 assert.deepEqual(verifyRollback(result.digest,result.body,args,new Set()),result.candidate)
})
