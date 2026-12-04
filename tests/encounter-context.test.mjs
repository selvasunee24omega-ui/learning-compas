import {test} from 'node:test'
import assert from 'node:assert/strict'
import {interpretEncounter} from '../.inquiry-test/question-led/encounterContext.js'
const input={question:'Why are idli and dosa different?',observations:[{kind:'child-words',text:'We steam idli'},{kind:'parent-interpretation',text:'May need a word for tawa cooking'}],preference:'vocabulary',willingness:'yes'}
test('separates evidence and interpretation without inferring mastery',()=>{
 const result=interpretEncounter(input)
 assert.equal(result.evidence.length,1)
 assert.equal(result.interpretations.length,1)
 assert.equal(result.intervention,'vocabulary')
 assert.equal(result.mastery,'not-inferred')
 assert.equal(result.vocabularyGap,'not-inferred')
})
test('unknown willingness and refusal override intervention preference',()=>{
 for(const willingness of ['no','unknown']) assert.equal(interpretEncounter({...input,willingness}).intervention,'pause')
})
