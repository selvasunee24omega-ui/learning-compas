import test from 'node:test'
import assert from 'node:assert/strict'
import {buildReleaseIndex,rankCandidates} from '../.inquiry-test/retrieval/releaseIndex.js'
const resource=(id,status='approved')=>({id,title:id,status,safe:true,rights:'original',language:'en',bands:['6-9'],source:'Synthetic fixture',instruction:'Fixture',detail:{knowledge:'Synthetic evidence'}})
const offering=(id,terms,status='approved')=>({id,conceptId:id,band:'6-9',status,source:'Synthetic fixture',terms,resourceId:id})
const pack={version:'fixture',offerings:[offering('egg',['dragonfly egg']),offering('flight',['dragonfly flight']),offering('draft',['dragonfly egg'],'draft'),offering('unsafe',['dragonfly egg'])],resources:[resource('egg'),resource('flight'),resource('draft'),{...resource('unsafe'),safe:false}]}
test('index excludes draft and unsafe records',()=>assert.deepEqual(buildReleaseIndex(pack,'en','2026-12-04').entries.map(e=>e.resourceId),['egg','flight']))
test('exact aliases outrank partial overlap',()=>{const index=buildReleaseIndex(pack,'en','2026-12-04');assert.deepEqual(rankCandidates(index,'Dragonfly egg?','6-9').map(x=>x.entry.resourceId),['egg','flight']);assert.equal(rankCandidates(index,'Dragonfly egg?','6-9')[0].score,2)})
test('unsupported language, band and unrelated query abstain',()=>{const index=buildReleaseIndex(pack,'en','2026-12-04');assert.deepEqual(buildReleaseIndex(pack,'ta','2026-12-04').entries,[]);assert.deepEqual(rankCandidates(index,'dragonfly','12-15'),[]);assert.deepEqual(rankCandidates(index,'galaxy','6-9'),[])})
test('duplicate resource identifiers rejected',()=>assert.throws(()=>buildReleaseIndex({...pack,resources:[...pack.resources,pack.resources[0]]},'en','2026-12-04')))
