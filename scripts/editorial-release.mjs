import {createHash,verify} from 'node:crypto'
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {stage,release} from '../.inquiry-test/content.js'
const hash=x=>createHash('sha256').update(x).digest('hex')
const [snapshotPath,reviewPath,out,publicKeyPath,signaturePath]=process.argv.slice(2)
if(!snapshotPath||!reviewPath||!out||!publicKeyPath||!signaturePath)throw Error('Usage: snapshot review output-directory')
const trustedDigest=process.env.COMPASS_TRUSTED_REVIEWER_KEY_SHA256
const keyBytes=readFileSync(publicKeyPath)
if(!trustedDigest||hash(keyBytes)!==trustedDigest)throw Error('Reviewer key not authorized by trusted configuration')
const reviewBytes=readFileSync(reviewPath)
if(!verify(null,reviewBytes,keyBytes,readFileSync(signaturePath)))throw Error('Invalid reviewer signature')
const bytes=readFileSync(snapshotPath),s=stage(JSON.parse(bytes)),review=JSON.parse(reviewBytes)
if(review.snapshotSha256!==hash(bytes)||!review.reviewer?.trim()||!review.rationale?.trim()||!Array.isArray(review.approvedIds))throw Error('Review not bound to snapshot')
const ids=new Set(review.approvedIds)
for(const row of [...s.concepts,...s.offerings])row.status=row.status==='withdrawn'?'withdrawn':ids.delete(row.id)?'approved':'draft'
if(ids.size)throw Error('Unknown approval IDs')
for(const e of s.edges)if(e.status!=='withdrawn')e.status='draft'
const candidate=release(s)
if(!candidate.offerings.length)throw Error('No approved offerings')
const body=JSON.stringify({candidate,review},null,2)
const digest=hash(body)
mkdirSync(out,{recursive:true})
writeFileSync(out+'/'+digest+'.json',body,{flag:'wx'})
console.log(digest)
// Offline candidate only: reviewer identity must be authenticated externally.
// No active production pointer is modified.
