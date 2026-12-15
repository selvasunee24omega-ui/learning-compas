import test from 'node:test'
import assert from 'node:assert/strict'
import {mediaInvitation} from '../.inquiry-test/question-led/mediaInquiry.js'
test('one optional invitation, no party input',()=>assert.deepEqual(mediaInvitation('source',true,false),{id:'source',prompt:'Where did this information first come from?',optional:true}))
test('pause, safety and used moves suppress invitation',()=>{assert.equal(mediaInvitation('source',false,false),null);assert.equal(mediaInvitation('source',true,true),null);assert.equal(mediaInvitation('source',true,false,['source']),null)})
