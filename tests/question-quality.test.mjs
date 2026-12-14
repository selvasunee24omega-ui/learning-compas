import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {composeQuestionCollection} from '../.inquiry-test/question-led/questionCollection.js'
import {founderEncounterConcepts} from '../.inquiry-test/question-led/draftKnowledge.js'

const encounters = founderEncounterConcepts(JSON.parse(readFileSync(new URL('../content/staging/founder-encounter-candidates.json', import.meta.url))))
const habitats = {conceptId:'science:SCI-EC-001', label:'Habitats', topic:'Habitats', terms:['shelter'], aliases:['hive'], status:'draft', source:'draft',
  authored:[{text:'Why might different creatures live under a stone and on a tree?', purpose:'Explore'}]}

test('handover bee-hive example: specific questions, safety note, no generic habitat drift', () => {
  for (const words of ['How do bees build a hive?', 'How do bees survive in the rain?']) {
    const r = composeQuestionCollection(words, [...encounters, habitats], 'draft-preview')
    assert.equal(r.status, 'collection', words)
    assert.equal(r.concept.conceptId, 'encounter:bee-hive-and-rain', words)
    const prompts = r.questions.map(q => q.prompt).join(' ')
    for (const facet of [/where do bees/i, /materials/i, /six-sided cells/i, /rainwater/i, /different kinds of bees/i]) assert.match(prompts, facet, words)
    assert.match(r.parent.safetyNote, /safe distance/)
    assert.equal(composeQuestionCollection(words, [...encounters, habitats], 'released').status, 'gap', 'draft never reaches families')
  }
})

test('authored questions about another facet follow the on-topic ones', () => {
  const r = composeQuestionCollection('Where do bees make a hive?', [habitats], 'draft-preview')
  assert.equal(r.status, 'collection')
  const off = r.questions.findIndex(q => /stone and on a tree/.test(q.prompt))
  assert.ok(off > 0, 'off-topic authored question is not first')
  assert.equal(r.questions[off].purpose, 'A related idea from this topic')
})
