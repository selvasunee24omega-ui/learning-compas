import test from 'node:test'
import assert from 'node:assert/strict'
import {parseInquiry} from '../.inquiry-test/question-led/inquiryParse.js'
import {composeQuestionCollection} from '../.inquiry-test/question-led/questionCollection.js'
import {drafts} from '../scripts/science-inquiry-probe.mjs'

const clause = q => parseInquiry(q)?.clause ?? null

test('a word before a preposition is what is said of the subject, not part of it', () => {
  assert.equal(clause('Why is a nail sharp at one end?'), 'a nail is sharp at one end')
  assert.equal(clause('Why are buildings built on foundations?'), 'buildings are built on foundations')
  assert.equal(clause('Why is the sky blue at night?'), 'the sky is blue at night')
  assert.equal(clause('Is the Moon made of cheese?'), 'the Moon is made of cheese')
  assert.equal(clause('Why is sea water salty?'), 'sea water is salty')
})

test('questions the parser cannot rebuild safely fall back instead of repeating broken words', () => {
  assert.equal(parseInquiry('Why are there beams of light from the torch?'), null)
  assert.equal(parseInquiry('Why do some children not go to school?'), null)
  assert.equal(parseInquiry('Why is grandmas hair white?'), null)
})

test('composed questions read correctly for the cases seen in the 14 Dec probes', () => {
  const concepts = drafts()
  const prompts = ['Why is a nail sharp at one end?', 'Why are there beams of light from the torch?', 'Why are buildings built on foundations?']
    .flatMap(q => composeQuestionCollection(q, concepts, 'draft-preview').questions ?? []).map(q => q.prompt)
  assert.ok(prompts.every(p => !/sharp not at|there beams|buildings built are/.test(p)), prompts.join(' | '))
})
