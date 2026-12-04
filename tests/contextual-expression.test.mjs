import {test} from 'node:test'
import assert from 'node:assert/strict'
import {contextualExpression} from '../.inquiry-test/question-led/contextualExpression.js'
const question='Why are leaves green?'
const offering={id:'o',conceptId:'leaf',band:'6-9',status:'approved',terms:[question]}
const pack={version:'synthetic',offerings:[offering],resources:[]}
const spark={id:'s',form:'visual-1',tags:['leaf'],materials:['paper'],ageBand:'6-9',review:'approved',prompt:'Draw a leaf',reason:'Notice colour'}
const request={mode:'discover',availableMaterials:['paper']}
const policy={willing:true,safe:true,paused:false}
test('selects only a reviewed expression linked to the identified concept',()=>{
 assert.equal(contextualExpression(question,pack,[{...spark,id:'other',tags:['other']},spark],request,policy)?.id,'s')
 assert.equal(contextualExpression(question,pack,[{...spark,review:'draft'}],request,policy),null)
 assert.equal(contextualExpression(question,pack,[spark],{...request,availableMaterials:[]},policy),null)
 assert.equal(contextualExpression(question,pack,[spark],request,policy,['s']),null)
})
test('respects safety, willingness, pause, ongoing creation and ambiguity',()=>{
 for(const p of [{...policy,safe:false},{...policy,willing:false},{...policy,paused:true}]) assert.equal(contextualExpression(question,pack,[spark],request,p),null)
 for(const r of [{...request,declined:true},{...request,creating:true}]) assert.equal(contextualExpression(question,pack,[spark],r,policy),null)
 assert.equal(contextualExpression(question,{...pack,offerings:[offering,{...offering,conceptId:'other'}]},[spark],request,policy),null)
 assert.equal(contextualExpression('Unrelated question',pack,[spark],request,policy),null)
})
