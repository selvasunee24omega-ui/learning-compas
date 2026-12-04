import test from 'node:test'
import assert from 'node:assert/strict'
import {decideRetrieval} from '../.inquiry-test/retrieval/decision.js'
const entry={conceptId:'fusion',resourceId:'r',band:'6-9',aliases:['solar fusion'],source:'Synthetic'}
const index={version:'fixture',locale:'en',asOf:'2026-12-04',entries:[entry]}
const pack={version:'fixture',offerings:[{id:'o',conceptId:'fusion',band:'6-9',status:'approved',terms:['solar fusion'],resourceId:'r'}],resources:[{id:'r',status:'approved',safe:true,rights:'original',language:'en',bands:['6-9'],source:'Synthetic',detail:{knowledge:'Synthetic explanation'}}]}
const ctx={question:'solar fusion',band:'6-9',locale:'en',asOf:'2026-12-04',willing:true,safetyHold:false,intent:'explain'}
const channels=[{channel:'vector',releaseVersion:'fixture',locale:'en',entries:[entry]}]
test('safety and willingness take precedence',()=>{assert.equal(decideRetrieval({...ctx,safetyHold:true,willing:false},pack,index,channels).kind,'safety');assert.equal(decideRetrieval({...ctx,willing:false},pack,index,channels).kind,'pause');assert.equal(decideRetrieval({...ctx,intent:'unsure'},pack,index,channels).kind,'pause')})
test('candidate ranking never authorizes paraphrased factual answer',()=>{const result=decideRetrieval({...ctx,question:'how does the sun shine'},pack,index,channels);assert.equal(result.kind,'gap');assert.equal(result.candidates.length,1);assert.equal(decideRetrieval(ctx,pack,index,channels).kind,'answer')})
test('exploration and release boundaries',()=>{assert.equal(decideRetrieval({...ctx,intent:'explore'},pack,index,channels).kind,'explore');assert.equal(decideRetrieval(ctx,null,index,channels).kind,'gap');assert.equal(decideRetrieval({...ctx,asOf:'2026-12-05'},pack,index,channels).kind,'gap');const result=decideRetrieval({...ctx,intent:'explore'},{...pack,resources:[{...pack.resources[0],status:'draft'}]},index,channels);assert.deepEqual(result.candidates,[])})
