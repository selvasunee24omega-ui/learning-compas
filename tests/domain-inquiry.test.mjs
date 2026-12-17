// Every knowledge domain: a child's everyday question reaches a concept in that domain, and its first questions
// are not the natural-science fallbacks (16 Dec 2026 audit). Draft knowledge, as assembled for the founder preview.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { composeQuestionCollection, domainStarterQuestions } from '../.inquiry-test/question-led/questionCollection.js'
import * as D from '../.inquiry-test/question-led/draftKnowledge.js'

const load = f => JSON.parse(readFileSync(new URL('../content/staging/' + f, import.meta.url)))
const drafts = D.attachQuestionSets(D.withPilotEncounters(D.withAliasCandidates([...D.scienceDraftConcepts({
  concepts: load('science-concepts-v1.json'), inquiry: load('science-inquiry-consolidated-v1.json'),
  vocabulary: load('science-parent-vocabulary-consolidated-v1.json'), teaching: load('science-teaching-records-v1.json'),
  pedagogy: load('science-pedagogy-context-candidates.json'),
}), ...D.mathDraftConcepts(load('math-v1.json'), D.mathDraftNames(load('math-concept-drafts.json'))), ...D.registryDraftConcepts(load('notion-inquiry-registry.json')),
  ...D.founderEncounterConcepts(load('founder-encounter-candidates.json')), ...D.founderEncounterConcepts(load('math-question-sets.json')),
  ...D.languageDraftConcepts(load('notion-language-6-9.json'), load('language-question-candidates.json')), ...D.historyDraftConcepts(load('notion-history-6-9.json')),
  ...D.candidateQuestionConcepts(load('rel-inr-lif-question-candidates.json')), ...D.societyDraftConcepts(load('notion-society-6-9.json')),
  ...D.makingDraftConcepts(load('notion-making-6-9.json'))], load('everyday-alias-candidates.json')), load('llc45-pilot-review-manifest.json'), load('llc45-pilot-encounter-terms.json')))
const scienceOnly = /cannot see|safely check|what might be happening|how do you think it happens/i
const cases = [
 [
  "What colours make orange?",
  "art:"
 ],
 [
  "Why is the sky painted blue in pictures?",
  "encounter:"
 ],
 [
  "How do artists draw faces?",
  "art:"
 ],
 [
  "Why do some drawings look far away?",
  "art:"
 ],
 [
  "How do you make a pot out of clay?",
  "craft:"
 ],
 [
  "How do you weave a basket?",
  "craft:"
 ],
 [
  "Why does the drum keep the beat?",
  "music:"
 ],
 [
  "Why do some songs sound happy and some sad?",
  "music:"
 ],
 [
  "What is a raga?",
  "music:"
 ],
 [
  "How do dancers keep their balance?",
  "movement:"
 ],
 [
  "Why do Bharatanatyam dancers use hand gestures?",
  "movement:"
 ],
 [
  "How do puppets move?",
  "theatre:"
 ],
 [
  "How do actors pretend to be someone else?",
  "theatre:"
 ],
 [
  "What did people eat long ago?",
  "history:"
 ],
 [
  "How do we know how old something is?",
  "society:"
 ],
 [
  "Why do people celebrate Pongal?",
  "history:"
 ],
 [
  "Why are some places hot and some cold?",
  "science:"
 ],
 [
  "How do maps show mountains?",
  "history:"
 ],
 [
  "Why do we have rules?",
  "society:"
 ],
 [
  "Who makes the laws?",
  "society:"
 ],
 [
  "Why do some people have more money?",
  "society:"
 ],
 [
  "Why do we have to share?",
  "math:"
 ],
 [
  "What does this word mean?",
  "language:"
 ],
 [
  "Why do words rhyme?",
  "language:"
 ],
 [
  "How do you write a story?",
  "language:"
 ],
 [
  "Why do I feel angry?",
  "self-inquiry:"
 ],
 [
  "How can I calm down when I am upset?",
  "self-inquiry:"
 ],
 [
  "How do we say sorry?",
  "encounter:"
 ],
 [
  "How do I save money for a toy?",
  "practical-life:"
 ],
 [
  "How does a gear work?",
  "making:"
 ],
 [
  "How do robots know where to go?",
  "making:"
 ]
]

for (const [question, domain] of cases) test(`"${question}" reaches ${domain.slice(0, -1)}`, () => {
  const r = composeQuestionCollection(question, drafts, 'draft-preview')
  assert.equal(r.status, 'collection', question)
  assert.ok(r.concept.conceptId.startsWith(domain), `${question} → ${r.concept.conceptId}`)
  if (!domain.startsWith('science:') && !domain.startsWith('encounter:')) assert.ok(!r.questions.slice(0, 2).some(q => scienceOnly.test(q.prompt)), r.questions.map(q => q.prompt).join(' / '))
})

test('a concept opened from Explore with no questions of its own gets domain-shaped starters', () => {
  for (const id of ['math:N05', 'art:ART-SUB-001-01', 'history:H2.2-E01', 'society:R3-justice', 'language:CAND-LAN-001']) {
    const qs = domainStarterQuestions(id)
    assert.ok(qs.length >= 4, id)
    assert.ok(!qs.some(q => scienceOnly.test(q)), id + ': ' + qs.join(' / '))
  }
})

// Language, story and truth questions reach a concept that offers a family game (17 Dec 2026).
const games = load('registries/games.json').records
for (const [question, title] of [
  ['What makes a good story?', 'The short retell'],
  ['Why do people tell stories?', 'Same story, new door'],
  ['Why is the wolf always bad in stories?', 'The pot tells the story'],
  ['Why do we have different languages?', 'The word with no twin'],
  ['What is this called in Hindi?', 'Two languages, one picture'],
  ['Is that true?', 'Fact or judgment?'],
  ['What is the difference between a fact and an opinion?', 'Fact or judgment?'],
  ['Why do people disagree?', 'True for everyone, or true for me?'],
  ['Why do people sound angry when they talk?', 'One sentence, many meanings'],
  ["Why won't she listen to me?", 'Say it back first'],
]) test(`"${question}" can offer "${title}"`, () => {
  const r = composeQuestionCollection(question, drafts, 'draft-preview')
  assert.equal(r.status, 'collection', question)
  const offered = games.filter(g => g.conceptIds.includes(r.concept.conceptId))
    .sort((a, b) => a.conceptIds.indexOf(r.concept.conceptId) - b.conceptIds.indexOf(r.concept.conceptId)).slice(0, 2).map(g => g.title)
  assert.ok(offered.includes(title), `${r.concept.conceptId}: ${offered.join(' + ')}`)
})

test('an angry elephant is about sound, not how people speak', () => {
  assert.equal(composeQuestionCollection('What sound does an angry elephant make?', drafts, 'draft-preview').concept?.conceptId, 'science:SCI-WE-002')
})

test('everyday words for truth and talk do not pull nature questions away from their own concept', () => {
  for (const question of ['Is it true that the moon is following us?', 'Is it true that plants sleep at night?', 'Is it a fact that the sun is a star?', 'Is it true that dinosaurs had feathers?']) {
    const r = composeQuestionCollection(question, drafts, 'draft-preview')
    assert.equal(r.status, 'collection', question)
    assert.notEqual(r.concept.conceptId, 'science:SCI-SI-015', question)
  }
})

// Senses of 'mean', and the Earth and bat gaps (founder, 17 Dec 2026).
const reach = q => { const r = composeQuestionCollection(q, drafts, 'draft-preview'); return r.status === 'collection' ? r.concept.conceptId : r.status }
test('mean: unkind, the average and "what does it mean" are told apart', () => {
  for (const q of ['Why is he so mean?', 'Why are some children mean?', 'Why was she mean to me?', 'He was being mean to me', 'Why are people mean?']) assert.equal(reach(q), 'relationships:CAND-REL-006', q)
  for (const q of ['What is the mean?', 'What is the mean of these numbers?', 'How do I find the mean?']) assert.equal(reach(q), 'math:D16', q)
  for (const q of ['What do you mean?', 'What did he mean?', 'What does a red light mean?']) assert.notEqual(reach(q), 'math:D16', q)
  assert.equal(reach('What does this word mean?'), 'language:CAND-LAN-009')
})
test('questions about the round Earth and about bats reach a concept', () => {
  for (const q of ['Is it true that the earth is round?', 'Is the earth flat?', "Why don't we fall off the earth?"]) assert.equal(reach(q), 'science:SCI-FM-006', q)
  for (const q of ['Is it true that bats are blind?', 'How do bats see in the dark?', 'How do bats find their way?']) assert.equal(reach(q), 'science:SCI-LS-013', q)
  assert.equal(reach('Are bats birds?'), 'science:SCI-LS-015')
  assert.notEqual(reach('What is a cricket bat made of?'), 'science:SCI-LS-013')
})
test('"is it true that" is asked back in plain words', () => {
  for (const q of ['Is it true that bats are blind?', 'Is it true that the earth is round?', 'Is it true that plants sleep at night?', 'Is it true that dinosaurs had feathers?']) {
    const prompts = composeQuestionCollection(q, drafts, 'draft-preview').questions.map(x => x.prompt).join(' / ')
    assert.doesNotMatch(prompts, /it true/i, prompts)
  }
})

// Everyday maths and scenario questions reach the concept that holds a game or a problem (17 Dec 2026).
test('everyday questions reach the maths games and the founder scenarios', () => {
  for (const [q, id] of [['What is an even number?', 'math:N52'], ['What is a pattern?', 'math:A04'], ['What is symmetry?', 'math:G18'], ['What are the chances?', 'math:D34'],
    ['Why do we count in tens?', 'math:N16'], ['How do I share this fairly?', 'math:N48'], ['What is a family?', 'history:H2.2-O48'], ['What happens to dead leaves?', 'science:SCI-EC-007']]) assert.equal(reach(q), id, q)
  // The phrases must not pull other questions away from their own concept.
  assert.notEqual(reach('Why is my family loud?'), 'history:H2.2-O48')
  assert.notEqual(reach('Why do leaves change colour?'), 'science:SCI-EC-007')
  assert.notEqual(reach('What is the pattern on a tiger for?'), 'math:A04')
})
