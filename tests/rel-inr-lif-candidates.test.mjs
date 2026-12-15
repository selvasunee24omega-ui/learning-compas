import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {composeQuestionCollection} from '../.inquiry-test/question-led/questionCollection.js'
import {drafts} from '../scripts/science-inquiry-probe.mjs'

const staged = JSON.parse(readFileSync(new URL('../content/staging/rel-inr-lif-question-candidates.json', import.meta.url)))
const concepts = drafts()
const collect = words => composeQuestionCollection(words, concepts, 'draft-preview')

test('drafted candidates cover every Atlas REL, INR and LIF key, marked as not founder-authored', () => {
  assert.match(staged.provenance, /Not founder-authored/)
  assert.equal(staged.records.length, 38)
  for (const prefix of ['REL', 'INR', 'LIF']) assert.ok(staged.records.some(r => r.atlasKey.startsWith(`CAND-${prefix}-`)))
  for (const r of staged.records) {
    assert.equal(r.status, 'draft')
    assert.equal(r.composedPrompts, false)
    assert.ok(r.safety)
    for (const q of r.questions) { assert.match(q, /^[A-Z][^?!]*\?$/); assert.ok(q.split(/\s+/).length <= 14, q) }
  }
})

test('relationship, self-inquiry and practical-life collections show only the drafted questions, with their safeguard', () => {
  for (const words of ['My son feels left out at school. How can I help?', 'How can my child concentrate better?', 'How do I explain pocket money?']) {
    const r = collect(words)
    assert.equal(r.status, 'collection', words)
    assert.ok(r.questions.every(q => q.origin === 'authored'), words)
    assert.ok(r.parent.safetyNote, words)
  }
})

test('feelings are never inferred, and a child being struck goes to safety', () => {
  assert.equal(collect('Why do I feel jealous?').status, 'gap')
  assert.equal(collect('My brother hit me.').status, 'safety')
  assert.equal(collect('He pushed my sister').status, 'safety')
  assert.notEqual(collect('Why does the bat hit the ball?').status, 'safety')
})
