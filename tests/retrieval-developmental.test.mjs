import test from 'node:test'
import assert from 'node:assert/strict'
import {runRetrieval} from '../.inquiry-test/retrieval/pipeline.js'
const bands=['0-3','3-6','6-9','9-12','12-15','15-18']
const concepts=['solar fusion','equal fractions','active listening','musical rhythm']
const pack={version:'developmental-fixture',offerings:bands.flatMap(band=>concepts.map((conceptId,i)=>({id:band+'-'+i,conceptId,band,status:'approved',source:'Synthetic',terms:[conceptId],resourceId:band+'-'+i}))),resources:bands.flatMap(band=>concepts.map((_,i)=>({id:band+'-'+i,status:'approved',safe:true,rights:'original',language:'en',bands:[band],source:'Synthetic',detail:{knowledge:'Fixture '+band+' '+i}})))}
const ctx={locale:'en',asOf:'2026-12-04',willing:true,safetyHold:false,intent:'explain'}
test('24 band-concept combinations select only matching reviewed resource',()=>{
 for(const band of bands)for(const [i,question] of concepts.entries()){
 const r=runRetrieval({...ctx,band,question},pack)
 assert.equal(r.kind,'answer');assert.equal(r.answer.resourceId,band+'-'+i)
 }
})
test('missing scoped explanation is a gap, not a fallback to another band',()=>{
 for(const band of bands){
 const p={...pack,resources:pack.resources.filter(r=>r.id!==band+'-0')}
 assert.equal(runRetrieval({...ctx,band,question:concepts[0]},p).kind,'gap')
 }
})
test('voluntary exploration and pause across all bands',()=>{
 for(const band of bands){
 const c={...ctx,band,question:concepts[0]}
 assert.equal(runRetrieval({...c,willing:false},pack).kind,'pause')
 const r=runRetrieval({...c,intent:'explore'},pack)
 assert.equal(r.kind,'explore');assert.ok(r.candidates.length>0);assert.ok(r.candidates.every(x=>x.entry.band===band))
 }
})
