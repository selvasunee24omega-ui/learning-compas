import test from 'node:test'
import assert from 'node:assert/strict'
import {composeQuestionCollection} from '../.inquiry-test/question-led/questionCollection.js'
import {invitationQuestions} from '../.inquiry-test/question-led/draftKnowledge.js'
import {drafts} from '../scripts/science-inquiry-probe.mjs'

const concepts = drafts()
const collect = words => composeQuestionCollection(words, concepts, 'draft-preview')

test('invitation questions are taken verbatim, without stage directions', () => {
  assert.deepEqual(invitationQuestions('After a minor disagreement and only when safe and willing: What might help now? Adult describes.'), ['What might help now?'])
  assert.deepEqual(invitationQuestions('Fold paper. Explain equal area.'), [])
})

test('pilot encounters attach to their canonical candidates and lead with the pilot question', () => {
  const seed = collect('Why do seeds need water to grow?')
  assert.equal(seed.concept.conceptId, 'science:SCI-LS-006')
  assert.equal(seed.questions[0].prompt, 'What changes first when a mung seed begins growing?')
  assert.match(seed.parent.tryTogether, /mung seed/)
  assert.equal(collect('How do I double the recipe for four people?').concept.conceptId, 'math:R02')
})

test('relationship encounters show only their own invitation, never generic prompts', () => {
  const r = collect('My daughter had a fight with her friend. What should I do?')
  assert.equal(r.concept.conceptId, 'encounter:llc45:repair')
  assert.deepEqual(r.questions.map(q => q.prompt), ['What might help now?'])
  assert.match(r.parent.understanding, /no mandatory apology/)
  const l = collect("Why doesn't my brother listen to me?")
  assert.ok(l.questions.every(q => q.origin === 'authored'))
})

test('feelings are never inferred: emotion questions stay gaps', () => {
  assert.equal(collect('Why do I feel jealous?').status, 'gap')
})

test('contractions do not block a match', () => {
  assert.equal(collect("Why don't bridges fall down?").concept.conceptId, 'encounter:llc45:paper-bridge')
})
