import test from 'node:test'
import assert from 'node:assert/strict'
import {composeEncounter,eveningSkyKnowledge} from '../.inquiry-test/encounter.js'
import {facilitationQuestions,questionRubric,validateFacilitationQuestion} from '../.inquiry-test/facilitation.js'

const gic = {
  words:'At six last month we could still see the football players. Now it is dark. She thinks it is winter and the Sun feels cold.',
  kind:'observation', moments:[],
}
const respond = (response,options = {}) => composeEncounter({...gic,thinkTogether:{response},...options}).invitation

test('GIC-001 v2 remains an ordinary noticing until the parent opts in', () => {
  assert.equal(composeEncounter(gic).invitation.id,'gic-001-notice')
  assert.equal(respond('').id,'think-evidence')
  assert.equal(respond('',{words:'At six it is dark already. Last month we could still see the players.'}).id,'think-compare')
  assert.equal(respond('',{words:'A feather on the path.'}).id,'think-observe')
})

test('GIC-001 v2 chooses one move from the reply, with no repeated guessing', () => {
  const replies = [
    ['Maybe the Sun goes to sleep earlier.', 'evidence'],
    ['My socks have a blue stripe.', 'clarify'],
    ['I noticed the sky was darker.', 'connect'],
    ['I remember we saw the sky was lighter.', 'activate'],
    ['Maybe tomorrow the clouds will look the same.', 'consequence'],
    ['I changed my mind about the clouds.', 'reflect'],
    ['I don’t know. I have never heard about tilt.', 'observe'],
  ]
  for (const [reply,move] of replies) assert.equal(respond(reply).id,'think-'+move,reply)
  assert.equal(respond('Maybe it is winter.',{skipped:['think-evidence']}).id,'think-observe')
  assert.equal(respond('',{skipped:['think-evidence']}).id,'think-observe')
  assert.equal(respond('I noticed clouds because the sky was darker.',{skipped:['think-evidence']}).id,'think-alternatives')
})

test('direct explanation, safety and decline take precedence over refinement', () => {
  for (const [response,id] of [['Can you just tell me why?', 'teach'],
    ['I am too tired. Please tell me later.', undefined],
    ['Can we climb over the railing? Please tell me.', 'safety']]) {
    assert.equal(respond(response,{thinkTogether:{response,refine:true}})?.id,id)
  }
  assert.equal(respond('Our question changed.',{thinkTogether:{response:'',refine:true}}).id,'think-refine')
  assert.match(eveningSkyKnowledge,/rotation.*tilted axis.*does not get cold/)
  assert.equal(respond('I noticed darker clouds.',{intent:'explain'}).id,'teach')
  assert.equal(respond('Can we stop?',{intent:'explain'}),null)
})

test('the prompt rubric checks authored prompts and rejects multi-part or leading forms', () => {
  assert.equal(Object.keys(questionRubric).length,7)
  assert.ok(Object.values(facilitationQuestions).every(validateFacilitationQuestion))
  for (const prompt of ['Isn’t it because of winter?', 'What changed? Why?', 'What changed and why?']) {
    assert.equal(validateFacilitationQuestion({...facilitationQuestions.compare,prompt}),false)
  }
})

test('a child’s own question can guide the next optional move without replacing or scoring their observation', () => {
  const inquiry = {...gic,moments:[{
    invitation:respond(''), response:'', refinedQuestion:'  How does the sky change in summer?  ', recordedAt:'2026-11-26',
  }]}
  const result = composeEncounter({...inquiry,thinkTogether:{response:''}})
  assert.equal(result.invitation.id,'think-explore')
  assert.equal(inquiry.words,gic.words)
  assert.equal(inquiry.moments[0].response,'')
})
