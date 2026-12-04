import test from 'node:test'
import assert from 'node:assert/strict'
import {runContextualRetrieval,runRetrieval} from '../.inquiry-test/retrieval/pipeline.js'
const ctx={question:'solar fusion',band:'6-9',locale:'en',asOf:'2026-12-04',willing:true,safetyHold:false,intent:'explain'}
const pack={version:'fixture',offerings:[{id:'o',conceptId:'fusion',band:'6-9',status:'approved',source:'Synthetic',terms:['solar fusion','sun energy'],resourceId:'r'}],resources:[{id:'r',status:'approved',safe:true,rights:'original',language:'en',bands:['6-9'],source:'Synthetic',detail:{knowledge:'Reviewed fixture'}}]}
const moments=[{id:'a',questionId:'q',words:'sun energy',voice:'child',kind:'question'},{id:'b',questionId:'q2',words:'music',voice:'parent',kind:'question'},{id:'c',questionId:'q3',words:'solar fusion',voice:'child',kind:'question'}]
const input={moments,selectedIds:['a','b'],parentConfirmed:true,willing:true}
test('only confirmed selected same-concept history is returned separately',()=>{
 const r=runContextualRetrieval(ctx,pack,input)
 assert.deepEqual(r.outcome,runRetrieval(ctx,pack))
 assert.deepEqual(r.connections,[{...moments[0],status:'historical-context'}])
})
test('no history for refusal, missing release, unsafe or ambiguous current question',()=>{
 for(const [c,p,i] of [[ctx,pack,{...input,parentConfirmed:false}],[ctx,pack,{...input,willing:false}],[{...ctx,willing:false},pack,input],[{...ctx,safetyHold:true},pack,input],[ctx,null,input],[{...ctx,question:'sun'},pack,input],[{...ctx,asOf:'invalid'},pack,input]])assert.deepEqual(runContextualRetrieval(c,p,i).connections,[])
})

test('exact history outranks embedded phrase; cap and ambiguity preserved',()=>{
 const words=['how does solar fusion work','sun energy','solar fusion and music rhythm','solar fusion','why solar fusion happens','unrelated']
 const moments=words.map((words,i)=>({id:String(i),questionId:'q',words,voice:'child',kind:'question'}))
 const p={...pack,offerings:[...pack.offerings,{...pack.offerings[0],id:'o2',conceptId:'music',terms:['music rhythm'],resourceId:'r2'}],resources:[...pack.resources,{...pack.resources[0],id:'r2'}]}
 const r=runContextualRetrieval(ctx,p,{moments,selectedIds:moments.map(m=>m.id),parentConfirmed:true,willing:true})
 assert.deepEqual(r.connections.map(m=>m.id),['1','3','0'])
 assert.deepEqual(r.outcome,runRetrieval(ctx,p))
})
