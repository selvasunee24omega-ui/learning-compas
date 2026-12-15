import test from 'node:test'
import assert from 'node:assert/strict'
import {localKnowledgeRepository,localContextSelection,localExpressionSelection} from '../.inquiry-test/contracts/adapters.js'
const request={question:'Synthetic question',locale:'en',band:'6-9',releaseVersion:'fixture',asOf:'2026-12-04'}
test('missing verified release yields gap',async()=>assert.deepEqual(await localKnowledgeRepository(null).retrieve(request),{ok:true,value:null}))
test('invalid request fails closed',async()=>assert.deepEqual(await localKnowledgeRepository(null).retrieve({...request,asOf:'invalid'}),{ok:false,error:'invalid'}))
test('continuity requires confirmation and willingness',()=>{const input={moments:[{id:'m',questionId:'q',words:'Synthetic words',voice:'child',kind:'question'}],selectedIds:['m'],parentConfirmed:true,willing:true};assert.equal(localContextSelection.select(input).value.length,1);assert.deepEqual(localContextSelection.select({...input,parentConfirmed:false}).value,[]);assert.deepEqual(localContextSelection.select({...input,willing:false}).value,[])})
test('expression abstains when declined or no approved offering',()=>{const request={mode:'discover',contextTags:['fixture'],availableMaterials:[]};assert.equal(localExpressionSelection(request,[]),null);assert.equal(localExpressionSelection({...request,declined:true},[]),null)})
