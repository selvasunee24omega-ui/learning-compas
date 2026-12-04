import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash,generateKeyPairSync,sign} from 'node:crypto'
import {verifyVisualRelease} from '../scripts/visual-release.mjs'
const hash=b=>createHash('sha256').update(b).digest('hex')
const bytes=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aWZkAAAAASUVORK5CYII=','base64')
const asset={id:'visual-test',version:'1',resourceId:'r',conceptId:'c',kind:'diagram',path:'/visuals/test.png',sha256:hash(bytes),creator:'Synthetic fixture',source:'Synthetic fixture',rights:'original',attribution:'Synthetic fixture',alt:'Test pixel',description:'Synthetic test only',limitation:'Not educational content',status:'approved',accessibilityReviewed:true,withdrawn:false}
const {privateKey,publicKey}=generateKeyPairSync('ed25519')
const key=publicKey.export({type:'spki',format:'pem'})
function fixture(assets=[asset]){
 const manifest=Buffer.from(JSON.stringify({kind:'visual-v1',reviewer:'Synthetic test',rationale:'Test only',assets}))
 return {manifest,signature:sign(null,manifest,privateKey),key,trustedKeyDigest:hash(key),trustedManifestDigest:hash(manifest),withdrawals:[],pack:{resources:[{id:'r',status:'approved',safe:true}],offerings:[{status:'approved',conceptId:'c',resourceIds:['r']}]},read:async()=>Uint8Array.from(bytes).buffer}
}
test('authenticated visual binds to approved concept and resource',async()=>{
 const result=await verifyVisualRelease(fixture())
 assert.equal(result.length,1)
 assert.equal(result[0].dataUrl,'data:image/png;base64,'+bytes.toString('base64'))
})
test('visual release rejects tampering, untrusted review, withdrawal and missing bytes',async()=>{
 for(const overrides of [{signature:Buffer.alloc(64)},{trustedKeyDigest:'0'.repeat(64)},{trustedManifestDigest:'0'.repeat(64)},{withdrawals:['visual-test']},{withdrawals:['c']},{withdrawals:['r']},{pack:null},{read:async()=>new Uint8Array([1,2,3]).buffer},{read:async()=>{throw Error('missing')}}]){
  await assert.rejects(()=>verifyVisualRelease({...fixture(),...overrides}))
 }
})
test('visual release rejects draft, ambiguous, inaccessible and unknown-rights assets',async()=>{
 for(const assets of [[{...asset,status:'draft'}],[asset,{...asset,id:'duplicate'}],[{...asset,accessibilityReviewed:false}],[{...asset,rights:'unknown'}],[{...asset,path:'/visuals/../test.png'}]]){
  await assert.rejects(()=>verifyVisualRelease(fixture(assets)))
 }
})
