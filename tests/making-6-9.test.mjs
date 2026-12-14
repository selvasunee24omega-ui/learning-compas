import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {composeQuestionCollection} from '../.inquiry-test/question-led/questionCollection.js'
import {drafts} from '../scripts/science-inquiry-probe.mjs'

const staged = JSON.parse(readFileSync(new URL('../content/staging/notion-making-6-9.json', import.meta.url)))
const concepts = drafts()
const collect = words => composeQuestionCollection(words, concepts, 'draft-preview')

test('every making seed is verbatim from the Atlas D07 snapshot', () => {
  execFileSync(process.execPath, ['scripts/import-notion-making.mjs', '--check'])
  assert.equal(staged.records.length, 36)
  for (const r of staged.records) { assert.match(r.conceptId, /^making:P[123]-[a-z-]+$/); assert.equal(r.idStatus, 'review-local'); assert.ok(r.safety) }
})

test('everyday machine questions reach making, with the section safeguard', () => {
  const r = collect('How does a pulley help lift a bucket?')
  assert.equal(r.concept.conceptId, 'making:P2-pulleys')
  assert.match(r.parent.safetyNote, /pinch points/)
  assert.equal(collect('Why does a seesaw go up and down?').concept.conceptId, 'making:P2-levers')
})

test('ambiguous everyday words do not reach making or theatre', () => {
  assert.ok(!collect('Why does light bend in water?').concept?.conceptId?.startsWith('making:'))
  assert.ok(!collect('Why are there beams of light from the torch?').concept?.conceptId?.startsWith('making:'))
  assert.notEqual(collect('Why does the tower of blocks fall down?').concept?.conceptId, 'theatre:CAND-MOV-008/blocking')
})
