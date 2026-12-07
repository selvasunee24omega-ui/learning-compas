import {createHash,verify} from 'node:crypto'
import {selectVisualAsset} from '../.inquiry-test/question-led/visualAsset.js'
import {verifiedVisual} from '../.inquiry-test/question-led/visualIntegrity.js'
const hash=b=>createHash('sha256').update(Buffer.from(b)).digest('hex')
export async function verifyVisualRelease({manifest,signature,key,trustedKeyDigest,trustedManifestDigest,withdrawals,pack,read}){
 if(!trustedKeyDigest||hash(key)!==trustedKeyDigest||!trustedManifestDigest||hash(manifest)!==trustedManifestDigest||!verify(null,manifest,key,signature)) throw Error('Visual release authentication failed')
 if(!Array.isArray(withdrawals)||withdrawals.some(x=>typeof x!=='string'||!x.trim())) throw Error('Trusted withdrawals required')
 const data=JSON.parse(manifest.toString('utf8'))
 if(data.kind!=='visual-v1'||!data.reviewer?.trim()||!data.rationale?.trim()||!Array.isArray(data.assets)) throw Error('Invalid visual manifest')
 const seen=new Set(), result=[]
 for(const a of data.assets){
  if(seen.has(a.id)||withdrawals.some(x=>[a.id,a.resourceId,a.conceptId].includes(x))) throw Error('Duplicate or withdrawn visual')
  seen.add(a.id)
  if(!selectVisualAsset(data.assets,a.resourceId,a.conceptId)||!pack?.resources.some(r=>r.id===a.resourceId&&r.status==='approved'&&r.safe===true)||!pack.offerings.some(o=>o.status==='approved'&&o.conceptId===a.conceptId&&(o.resourceIds??[o.resourceId]).includes(a.resourceId))) throw Error('Visual lacks approved resource binding')
  const checked=await verifiedVisual(data.assets,a.resourceId,a.conceptId,read,async bytes=>hash(bytes))
  if(!checked) throw Error('Visual bytes failed integrity checks')
  result.push({...a,dataUrl:'data:'+checked.mime+';base64,'+Buffer.from(checked.bytes).toString('base64')})
 }
 return result
}
