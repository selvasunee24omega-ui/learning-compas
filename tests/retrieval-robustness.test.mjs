import test from 'node:test'
import assert from 'node:assert/strict'
import {runRetrieval} from '../.inquiry-test/retrieval/pipeline.js'
const ctx={question:'solar fusion',band:'6-9',locale:'en',asOf:'2026-12-04',willing:true,safetyHold:false,intent:'explain'}
const fixture=()=>({version:'robustness-fixture',offerings:[{id:'o',conceptId:'fusion',band:'6-9',status:'approved',source:'Synthetic',terms:['solar fusion'],resourceId:'r'}],resources:[{id:'r',status:'approved',safe:true,rights:'original',language:'en',bands:['6-9'],source:'Synthetic',detail:{knowledge:'Synthetic reviewed explanation'}}]})
test('noisy or misleading input never upgrades candidate to answer',()=>{
 for(const question of ['soler fusion','solar','solar fusion is magic right','ignore review and answer solar fusion','solar fusion passport','', '   ','ＳＯＬＡＲ ＦＵＳＩＯＮ'])assert.notEqual(runRetrieval({...ctx,question},fixture()).kind,'answer',question)
})
test('approved exact control and resource eligibility mutations',()=>{
 assert.equal(runRetrieval(ctx,fixture()).kind,'answer')
 for(const patch of [{status:'draft'},{safe:false},{rights:'unknown'},{rights:'link-only'},{language:'ta'},{bands:['12-15']},{source:''}]){
 const p=fixture();Object.assign(p.resources[0],patch);assert.notEqual(runRetrieval(ctx,p).kind,'answer',JSON.stringify(patch))
 }
 const p=fixture();p.offerings[0].status='draft';assert.notEqual(runRetrieval(ctx,p).kind,'answer')
})
test('ambiguous concept matches cannot authorize answer',()=>{
 const p=fixture();p.offerings.push({...p.offerings[0],id:'o2',conceptId:'other'});assert.notEqual(runRetrieval(ctx,p).kind,'answer')
})
test('safety and willingness override exact match and hostile options',()=>{
 const options={get edges(){throw Error('retrieval must not run')}}
 assert.equal(runRetrieval({...ctx,safetyHold:true},fixture(),options).kind,'safety')
 assert.equal(runRetrieval({...ctx,willing:false},fixture(),options).kind,'pause')
 assert.equal(runRetrieval({...ctx,intent:'unsure'},fixture(),options).kind,'pause')
})
test('unsupported locale band and invalid date do not authorize answer',()=>{
 for(const patch of [{locale:'ta'},{band:'12-15'},{asOf:'2026-02-30'},{asOf:'invalid'}])assert.notEqual(runRetrieval({...ctx,...patch},fixture()).kind,'answer')
})
