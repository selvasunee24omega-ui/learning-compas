import test from 'node:test'
import assert from 'node:assert/strict'
import {composeQuestionCollection} from '../.inquiry-test/question-led/questionCollection.js'
import {stem} from '../.inquiry-test/question-led/conceptMention.js'
import {drafts} from '../scripts/science-inquiry-probe.mjs'

const concepts = drafts()
const conceptOf = words => composeQuestionCollection(words, concepts, 'draft-preview').concept?.conceptId

test('LLC-45 science pilot topics, in a child\'s words, reach their canonical candidates', () => {
  const pilot = {
    'Why do seeds need water to grow?': 'science:SCI-LS-006',
    'Why do leaves have different shapes?': 'science:SCI-LS-005',
    'Why does the car go faster down a steeper ramp?': 'science:SCI-FM-005',
    'Why does my tea stay hot in a flask?': 'science:SCI-EN-008',
    'How do we hear sounds?': 'science:SCI-WE-002',
    'Why does the Moon change shape?': 'science:SCI-ES-014',
  }
  for (const [words, id] of Object.entries(pilot)) assert.equal(conceptOf(words), id, words)
})

test('irregular plurals stem to their singular', () => {
  assert.equal(stem('leaves'), stem('leaf'))
  assert.equal(stem('teeth'), stem('tooth'))
})

test('a describing word keeps the family\'s determiner in composed prompts', () => {
  const r = composeQuestionCollection('Why does the car go faster down a steeper ramp?', concepts, 'draft-preview')
  assert.ok(r.questions.some(q => q.prompt.includes('about a ramp')))
})

test('nest building is about habitats, not bird classification', () => {
  assert.equal(conceptOf('How do birds build nests?'), 'science:SCI-EC-001')
})
