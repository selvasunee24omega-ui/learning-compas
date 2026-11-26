import {createHash} from 'node:crypto'
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {stage,release} from '../.inquiry-test/content.js'
const hash=x=>createHash('sha256').update(x).digest('hex')
const [snapshotPath,reviewPath,out]=process.argv.slice(2)
if(!snapshotPath||!reviewPath||!out)throw Error('Usage: snapshot review output-directory')
const bytes=readFileSync(snapshotPath),s=stage(JSON.parse(bytes)),review=JSON.parse(readFileSync(reviewPath,'utf8'))
if(review.snapshotSha256!==hash(bytes)||!review.reviewer?.trim()||!review.rationale?.trim()||!Array.isArray(review.approvedIds))throw Error('Review not bound to snapshot')
const ids=new Set(review.approvedIds)
for(const row of [...s.concepts,...s.offerings])row.status=ids.delete(row.id)&&row.status!=='withdrawn'?'approved':'draft'
if(ids.size)throw Error('Unknown approval IDs')
for(const e of s.edges)e.status='draft'
const candidate=release(s)
if(!candidate.offerings.length)throw Error('No approved offerings')
const body=JSON.stringify({candidate,review},null,2)
const digest=hash(body)
mkdirSync(out,{recursive:true})
writeFileSync(out+'/'+digest+'.json',body,{flag:'wx'})
console.log(digest)
// Offline candidate only: reviewer identity must be authenticated externally.
// No active production pointer is modified.
