import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {composeQuestionCollection} from '../.inquiry-test/question-led/questionCollection.js'
import {drafts} from '../scripts/science-inquiry-probe.mjs'

const staged = JSON.parse(readFileSync(new URL('../content/staging/notion-society-6-9.json', import.meta.url)))
const concepts = drafts()
const collect = words => composeQuestionCollection(words, concepts, 'draft-preview')

test('staged society specifications match the Atlas snapshot, each with an R4 evidence pointer', () => {
  execFileSync(process.execPath, ['scripts/import-notion-society.mjs', '--check'])
  assert.equal(staged.records.length, 29)
  assert.equal(staged.records.filter(r => r.offeringClass === 'essential').length, 20)
  for (const r of staged.records) {
    assert.match(r.conceptId, /^society:R3-[a-z-]+$/)
    assert.equal(r.idStatus, 'review-local')
    assert.match(r.evidencePointer, /^R4 batch \d$/)
  }
})

test('society knowledge reaches family questions with the fictional-examples safeguard', () => {
  const r = collect('What is the government?')
  assert.equal(r.concept.conceptId, 'society:R3-government')
  assert.match(r.parent.safetyNote, /fictional examples/)
})

test('attention and motivation stay with self-inquiry, not duplicated by society', () => {
  assert.equal(collect('How can my child concentrate better?').concept.conceptId, 'self-inquiry:CAND-INR-003')
})

test('paying for public things is not read as what money is', () => {
  assert.notEqual(collect('Who pays for the roads?').concept?.conceptId, 'society:R3-money-functions')
})
