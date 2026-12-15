import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {composeQuestionCollection} from '../.inquiry-test/question-led/questionCollection.js'
import {drafts} from '../scripts/science-inquiry-probe.mjs'

const staged = JSON.parse(readFileSync(new URL('../content/staging/notion-history-6-9.json', import.meta.url)))
const concepts = drafts()
const collect = words => composeQuestionCollection(words, concepts, 'draft-preview')

test('staged history specifications match the Atlas snapshots, joined with both H2.2-R overlays', () => {
  execFileSync(process.execPath, ['scripts/import-notion-history.mjs', '--check'])
  assert.equal(staged.records.length, 74)
  assert.equal(staged.records.filter(r => r.offeringClass === 'essential').length, 21)
  for (const r of staged.records) {
    assert.match(r.conceptId, /^history:H2\.2-[EO]\d\d$/)
    assert.equal(r.idStatus, 'review-local')
    assert.match(r.parentPrompt, /\?$/)
    assert.ok(r.correctedInstruction && r.vocabulary.length, r.conceptId)
  }
})

test('the corrected instruction, not the superseded invitation, is what families try', () => {
  const r = collect('How do maps work?')
  assert.equal(r.concept.conceptId, 'history:H2.2-E10')
  assert.equal(r.parent.tryTogether, staged.records.find(x => x.key === 'E10').correctedInstruction)
  assert.ok(r.questions.some(q => q.prompt === 'What did our map leave out?'))
})

test('people are never the topic of a composed question', () => {
  const r = collect('What was it like when Paati was little?')
  assert.equal(r.concept.conceptId, 'history:H2.2-O12')
  assert.ok(r.questions.every(q => !/paati/i.test(q.prompt)))
})

test('everyday family questions reach history and geography', () => {
  assert.equal(collect('Why do rivers flow to the sea?').concept.conceptId, 'history:H2.2-O31')
  assert.ok(collect('Why do rivers flow to the sea?').questions.some(q => q.prompt === 'Where might this water go?'))
  assert.equal(collect('What do farmers and fishermen do?').concept.conceptId, 'history:H2.2-E13')
  // The jobs question set attaches to the Atlas livelihood concept rather than competing with it.
  assert.equal(collect('Why do people have different jobs?').concept.conceptId, 'history:H2.2-E13')
})
