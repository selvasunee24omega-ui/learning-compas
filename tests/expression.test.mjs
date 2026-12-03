import {test} from 'node:test'
import assert from 'node:assert/strict'
import {expressionRegistry,selectExpression} from '../.inquiry-test/expression.js'
import {composeEncounter} from '../.inquiry-test/encounter.js'
const request={mode:'bridge',familiar:['teaching-1'],contextTags:['story'],availableMaterials:[]}
const spark={id:'test-sound',form:'sound-9',bridgeFrom:['teaching-1'],tags:['story'],materials:[],ageBand:'6-9',review:'approved',prompt:'Imagine a bird journey using taps.',reason:'Synthetic test fixture only.'}
test('100 unique local forms',()=>{assert.equal(expressionRegistry.length,100);assert.equal(new Set(expressionRegistry.map(x=>x.key)).size,100)})
test('bridge requires relevant reviewed content',()=>{assert.equal(selectExpression(request,[spark]),spark);assert.equal(selectExpression(request,[{...spark,review:'draft'}]),null);assert.equal(selectExpression({...request,contextTags:[]},[spark]),null);assert.equal(selectExpression(request,[{...spark,materials:['clay']}]),null)})
test('decline, creating and skip return none',()=>{assert.equal(selectExpression({...request,declined:true},[spark]),null);assert.equal(selectExpression({...request,creating:true},[spark]),null);assert.equal(selectExpression(request,[spark],[spark.id]),null)})
test('explicit discovery without inquiry; no default content',()=>{const input={words:'',moments:[],expressionRequest:{...request,mode:'discover'}};assert.equal(composeEncounter(input).invitation,null);assert.equal(composeEncounter(input,undefined,[spark]).invitation?.id,spark.id)})
test('observation, safety, pause and direct explanation retain precedence',()=>{const input={words:'',moments:[],expressionRequest:{...request,mode:'discover'}};assert.equal(composeEncounter({...input,parentNoticing:{lens:'pattern'}},undefined,[spark]).invitation?.id,'notice-pattern');assert.equal(composeEncounter({...input,sourceContext:'traffic'},undefined,[spark]).invitation?.id,'safety');assert.equal(composeEncounter({...input,paused:true},undefined,[spark]).invitation,null);assert.notEqual(composeEncounter({...input,words:'How is cement made?',intent:'explain'},undefined,[spark]).invitation?.id,spark.id)})
