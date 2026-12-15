import test from 'node:test'
import assert from 'node:assert/strict'
import {runRetrieval} from '../.inquiry-test/retrieval/pipeline.js'
const ctx={question:'solar fusion',band:'6-9',locale:'en',asOf:'2026-12-04',willing:true,safetyHold:false,intent:'explain'}
const pack={version:'fixture',offerings:['fusion','atom'].map(id=>({id,conceptId:id,band:'6-9',status:'approved',source:'Synthetic',terms:[id==='fusion'?'solar fusion':'atom'],resourceId:id})),resources:['fusion','atom'].map(id=>({id,status:'approved',safe:true,rights:'original',language:'en',bands:['6-9'],source:'Synthetic',detail:{knowledge:'Synthetic '+id}}))}
test('exact reviewed answer and lexical gap',()=>{assert.equal(runRetrieval(ctx,pack).kind,'answer');const r=runRetrieval({...ctx,question:'how does solar fusion work'},pack);assert.equal(r.kind,'gap');assert.equal(r.candidates[0].entry.resourceId,'fusion')})
test('graph expansion is optional and scoped',()=>{const r=runRetrieval({...ctx,intent:'explore'},pack,{edges:[{from:'fusion',to:'atom',relation:'prerequisite',source:'Synthetic',status:'approved',releaseVersion:'fixture'}]});assert.equal(r.kind,'explore');assert.ok(r.candidates.some(c=>c.entry.resourceId==='atom'&&c.contributions.some(x=>x.channel==='graph')))})
test('safety, willingness and missing release short circuit',()=>{assert.equal(runRetrieval({...ctx,safetyHold:true},null).kind,'safety');assert.equal(runRetrieval({...ctx,willing:false},null).kind,'pause');assert.equal(runRetrieval(ctx,null).kind,'gap');assert.equal(runRetrieval({...ctx,asOf:'2026-02-30'},pack).kind,'gap')})
