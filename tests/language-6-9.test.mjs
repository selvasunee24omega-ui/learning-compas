import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {composeQuestionCollection} from '../.inquiry-test/question-led/questionCollection.js'
import {drafts} from '../scripts/science-inquiry-probe.mjs'

const staged = JSON.parse(readFileSync(new URL('../content/staging/notion-language-6-9.json', import.meta.url)))
const candidates = JSON.parse(readFileSync(new URL('../content/staging/language-question-candidates.json', import.meta.url)))
const concepts = drafts()
const collect = words => composeQuestionCollection(words, concepts, 'draft-preview')

test('staged language offerings match the Atlas snapshots', () => {
  execFileSync(process.execPath, ['scripts/import-notion-language.mjs', '--check'])
  assert.equal(staged.records.length, 45)
  for (const r of staged.records) {
    assert.match(r.conceptId, /^language:CAND-LAN-0\d\d$/)
    assert.equal(r.idStatus, 'review-local')
    assert.equal(r.status, 'draft')
    assert.ok(r.label && r.model && r.evidence, r.conceptId)
  }
})

test('every language offering has drafted questions in the R2.1 shape, marked for founder review', () => {
  assert.match(candidates.provenance, /founder review required/)
  assert.deepEqual(candidates.records.map(r => r.conceptId).sort(), staged.records.map(r => r.conceptId).sort())
  for (const r of candidates.records) for (const q of r.questions) {
    assert.match(q, /^[A-Z][^?!]*\?$/)
    assert.ok(q.split(/\s+/).length <= 14, q)
  }
})

test('LLC-45 language pilot topics reach their candidates', () => {
  assert.equal(collect('What do you think will happen next in this book?').concept.conceptId, 'language:CAND-LAN-011')
  assert.equal(collect('Can I tell the story again my way?').concept.conceptId, 'language:CAND-LAN-012')
})

test('composed prompts never echo a verb or a possessive as the topic', () => {
  const prompts = [...collect('How do I spell elephant?').questions, ...collect('How do I make my handwriting neat?').questions].map(q => q.prompt)
  assert.ok(prompts.every(p => !/about spell\?|about my /.test(p)), prompts.join(' | '))
})

test('reading and speech concepts carry the qualified-professional note', () => {
  assert.match(collect('Why do some words sound the same at the end?').parent.safetyNote, /qualified professional/)
})
