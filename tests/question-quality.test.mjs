import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {composeQuestionCollection} from '../.inquiry-test/question-led/questionCollection.js'
import {founderEncounterConcepts} from '../.inquiry-test/question-led/draftKnowledge.js'

const encounters = founderEncounterConcepts(JSON.parse(readFileSync(new URL('../content/staging/founder-encounter-candidates.json', import.meta.url))))
const habitats = {conceptId:'science:SCI-EC-001', label:'Habitats', topic:'Habitats', terms:['shelter'], aliases:['hive'], status:'draft', source:'draft',
  authored:[{text:'Why might different creatures live under a stone and on a tree?', purpose:'Explore'}]}

test('handover bee-hive example: the inquiry’s own focus leads, safety note, no generic habitat drift', () => {
  const hive = composeQuestionCollection('How do bees build a hive?', [...encounters, habitats], 'draft-preview')
  const rain = composeQuestionCollection('How do bees survive in the rain?', [...encounters, habitats], 'draft-preview')
  for (const r of [hive, rain]) {
    assert.equal(r.status, 'collection')
    assert.equal(r.concept.conceptId, 'encounter:bee-hive-and-rain')
    assert.match(r.parent.safetyNote, /safe distance/)
    assert.doesNotMatch(r.questions.map(q => q.prompt).join(' '), /stone and on a tree/)
  }
  // The founder's hive facets all reach the hive inquiry; the rain inquiry starts with rain.
  const hivePrompts = hive.questions.map(q => q.prompt).join(' ')
  for (const facet of [/where do bees/i, /materials/i, /six-sided cells/i, /different kinds of bees/i]) assert.match(hivePrompts, facet)
  assert.match(hive.questions[0].prompt, /shape of each cell/)
  assert.match(rain.questions[0].prompt, /rain/)
  assert.ok(rain.questions.slice(0, 4).every(q => /rain|dry|wet/i.test(q.prompt)), 'rain questions lead the rain inquiry')
  for (const words of ['How do bees build a hive?', 'How do bees survive in the rain?'])
    assert.ok(!composeQuestionCollection(words, [...encounters, habitats], 'released').questions?.some(q => q.origin === 'authored'), 'draft never reaches families')
})

test('authored questions about another facet follow the on-topic ones', () => {
  const r = composeQuestionCollection('Where do bees make a hive?', [habitats], 'draft-preview')
  assert.equal(r.status, 'collection')
  const off = r.questions.findIndex(q => /stone and on a tree/.test(q.prompt))
  assert.ok(off > 0, 'off-topic authored question is not first')
  assert.equal(r.questions[off].purpose, 'A related idea from this topic')
})
