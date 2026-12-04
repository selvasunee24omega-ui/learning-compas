import test from 'node:test'
import assert from 'node:assert/strict'
import {localContextSelection} from '../.inquiry-test/contracts/adapters.js'
import {runRetrieval} from '../.inquiry-test/retrieval/pipeline.js'
const moments=[{id:'m1',questionId:'q1',words:'Two hydrogen atoms make helium?',voice:'child',kind:'hypothesis'},{id:'m2',questionId:'q2',words:'Parent remembers a question about music',voice:'parent',kind:'question'},{id:'m3',questionId:'q3',words:' ',voice:'child',kind:'question'}]
const selection={moments,selectedIds:['m1','m3','missing'],parentConfirmed:true,willing:true}
const ctx={question:'solar fusion',band:'6-9',locale:'en',asOf:'2026-12-04',willing:true,safetyHold:false,intent:'explain'}
test('selected historical context preserves voice and excludes unselected or blank moments',()=>{
 assert.deepEqual(localContextSelection.select(selection).value,[{...moments[0],status:'historical-context'}])
 assert.deepEqual(localContextSelection.select({...selection,parentConfirmed:false}).value,[])
 assert.deepEqual(localContextSelection.select({...selection,willing:false}).value,[])
})
test('historical hypothesis cannot replace a verified release or present question',()=>{
 const history=localContextSelection.select(selection).value
 assert.equal(history.length,1)
 assert.equal(runRetrieval(ctx,null).kind,'gap')
 const pack={version:'fixture',offerings:[{id:'o',conceptId:'fusion',band:'6-9',status:'approved',source:'Synthetic',terms:['solar fusion'],resourceId:'r'}],resources:[{id:'r',status:'approved',safe:true,rights:'original',language:'en',bands:['6-9'],source:'Synthetic',detail:{knowledge:'Reviewed fixture'}}]}
 assert.equal(runRetrieval(ctx,pack).answer.text,'Reviewed fixture')
 assert.equal(runRetrieval({...ctx,question:'musical rhythm'},pack).kind,'gap')
 assert.equal(runRetrieval({...ctx,willing:false},pack).kind,'pause')
})
