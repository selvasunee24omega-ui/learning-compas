import test from 'node:test'
import assert from 'node:assert/strict'
import {rankVectors} from '../.inquiry-test/retrieval/vector.js'
const release={version:'fixture',locale:'en',asOf:'2026-12-04',entries:['fusion','light','cell'].map(id=>({conceptId:id,resourceId:id,band:'6-9',aliases:[id],source:'Synthetic'}))}
const record=(id,values)=>({conceptId:id,resourceId:id,band:'6-9',values})
const index={releaseVersion:'fixture',locale:'en',modelVersion:'synthetic-2d',dimensions:2,records:[record('fusion',[1,0]),record('light',[.8,.6]),record('cell',[0,1]),record('unreleased',[1,0])]}
const query={modelVersion:'synthetic-2d',values:[1,0]}
test('cosine ranks eligible released entries only',()=>{const r=rankVectors(release,index,query,'6-9');assert.deepEqual(r.map(x=>x.entry.resourceId),['fusion','light','cell']);assert.equal(r[0].score,1);assert.ok(Math.abs(r[1].score-.8)<1e-10)})
test('reject incompatible model, release, locale and invalid query',()=>{for(const q of [{...query,modelVersion:'other'},{...query,values:[0,0]},{...query,values:[NaN,1]},{...query,values:[1]}])assert.deepEqual(rankVectors(release,index,q,'6-9'),[]);assert.deepEqual(rankVectors(release,{...index,releaseVersion:'old'},query,'6-9'),[]);assert.deepEqual(rankVectors(release,{...index,locale:'ta'},query,'6-9'),[]);assert.deepEqual(rankVectors(release,index,query,'12-15'),[])})
test('duplicate eligible vectors fail closed',()=>assert.deepEqual(rankVectors(release,{...index,records:[...index.records,index.records[0]]},query,'6-9'),[]))
