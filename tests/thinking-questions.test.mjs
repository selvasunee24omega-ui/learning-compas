// Founder pedagogy (14 Dec 2026): questions should prompt the child to think, in the style of the golden
// inquiry cases: start from what the child can notice or already thinks, ask for reasons, invite a safe
// check, a connection or another possibility. Deterministic checks only; human review decides quality.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {composeQuestionCollection, inquiryKind, questionQualityIssues, howToUse} from '../.inquiry-test/question-led/questionCollection.js'
import {founderEncounterConcepts} from '../.inquiry-test/question-led/draftKnowledge.js'
import {naturalInquiries} from '../scripts/natural-inquiry-corpus.mjs'

const encounters = founderEncounterConcepts(JSON.parse(readFileSync(new URL('../content/staging/founder-encounter-candidates.json', import.meta.url))))
const approved = (conceptId, terms, extra={}) => ({conceptId, label:conceptId.split(':').pop().replace(/-/g,' '), terms, status:'approved', source:'Synthetic reviewed fixture', authored:[], ...extra})
const collect = words => composeQuestionCollection(words, encounters, 'draft-preview')

test('the kind of inquiry is recognised from the question itself', () => {
  assert.equal(inquiryKind('Why is an eggshell strong?'), 'why')
  assert.equal(inquiryKind('How does electricity work?'), 'how')
  assert.equal(inquiryKind('Why is idli soft and dosa crispy?'), 'compare')
  assert.equal(inquiryKind('Why do we see lightning before hearing thunder?'), 'compare')
  assert.equal(inquiryKind('Why are penguins birds?'), 'classify')
  assert.equal(inquiryKind('What is inside an electron?'), 'inside')
  assert.equal(inquiryKind('How does a musician earn money?'), 'human')
  assert.equal(inquiryKind('Why do people have different jobs?'), 'human')
  assert.equal(inquiryKind('How could we invent something to save water?'), 'design')
  assert.equal(inquiryKind('How can we share three dosas equally?'), 'problem')
  assert.equal(inquiryKind('How can ants carry things heavier than themselves?'), 'how')
})

test('composed questions never replace the child’s question or use abstract concept labels', () => {
  const adaptation = approved('sci:adaptation', ['survive'], {label:'Adaptation', verbs:['survive']})
  const r = composeQuestionCollection('How do frogs survive winter?', [adaptation], 'released')
  assert.equal(r.status, 'collection')
  const text = r.questions.map(q => q.prompt).join(' ')
  assert.doesNotMatch(text, /find out about|about adaptation/i)
  assert.ok(r.questions.every(q => questionQualityIssues(q.prompt).length === 0), text)
})

test('every collection names one starting question and gives contingent follow-ups', () => {
  for (const [, words] of naturalInquiries) {
    const r = collect(words)
    if (r.status !== 'collection') continue
    assert.equal(r.questions.filter(q => q.start).length, 1, words)
    assert.equal(r.questions[0].start, true, words)
    assert.ok(r.questions.filter(q => q.followUps.length).length >= Math.min(3, r.questions.length), words)
    assert.deepEqual(r.parent.howToUse, [...howToUse])
  }
})

test('the parent gets the answer first, and is told to give it when asked and to stop when the child wants', () => {
  const r = collect('How does the Sun make light?')
  assert.match(r.parent.answer, /not a fire/)
  assert.match(r.parent.howToUse.join(' '), /asks for the answer, give it/)
  assert.match(r.parent.howToUse.join(' '), /Stop whenever/)
})

test('authored lead questions pass the deterministic quality checks', () => {
  const problems = []
  for (const c of encounters) for (const a of c.authored) {
    const issues = questionQualityIssues(a.text)
    if (issues.length) problems.push(`${a.text} — ${issues.join(', ')}`)
  }
  assert.deepEqual(problems, [])
})

test('golden-case style: the inquiry’s own phenomenon drives the questions', () => {
  const ants = collect('How can ants carry things heavier than themselves?').questions.map(q => q.prompt)
  assert.match(ants[0], /ant holds what it carries/)
  assert.ok(ants.some(p => /tiny ant can lift/.test(p)))
  const egg = collect('Why is an eggshell strong?').questions.map(q => q.prompt)
  // Founder GIC-002 wording is preserved.
  for (const p of ['What do you notice about the shape of the egg?', 'What makes you think that shape might help?', 'What could you invent using a curved shape?']) assert.ok(egg.includes(p), p)
  const idli = collect('Why is idli soft and dosa crispy?').questions.map(q => q.prompt)
  assert.ok(idli.some(p => /uthappam/.test(p)), 'counterexample from the LLC-63 reference case')
})

test('mechanism questions carry something to show first', () => {
  const r = collect('How does a dragonfly egg survive heat?')
  const beneath = r.questions.find(q => q.practice === 'LTP-06')
  assert.ok(beneath.before)
})

test('hazard topics keep talk-only questions; marked hands-on questions are removed', () => {
  const r = collect('How does electricity work?')
  assert.ok(r.parent.safetyNote)
  assert.ok(r.questions.some(q => /switch/.test(q.prompt)), 'observing a light switch is not a hands-on hazard')
  const plastic = collect('How does plastic reach the ocean?')
  assert.ok(plastic.questions.some(q => /follow where water flows/.test(plastic.questions.map(x=>x.prompt).join(' '))), 'talking about ocean plastic is a topic, not an ocean activity')
})

test('feelings stay a gap: no inferred emotion and no draft content for inner life', () => {
  assert.equal(collect('Why do I feel jealous?').status, 'gap')
})

test('released mode is unchanged by draft sets', () => {
  for (const [, words] of naturalInquiries) assert.notEqual(composeQuestionCollection(words, encounters, 'released').status, 'collection', words)
})

test('a question set attaches to its staged concept instead of competing with it', async () => {
  const {attachQuestionSets} = await import('../.inquiry-test/question-led/draftKnowledge.js')
  const livelihood = {conceptId:'history:H2.2-E13', label:'Livelihood geography', terms:['livelihood'], status:'draft', source:'Atlas', authored:[{text:'Could people do different work in the same place?', purpose:'Atlas'}]}
  const merged = attachQuestionSets([livelihood, ...encounters])
  assert.ok(!merged.some(c => c.conceptId === 'encounter:different-jobs'))
  const r = composeQuestionCollection('Why do people have different jobs?', merged, 'draft-preview')
  assert.equal(r.concept.conceptId, 'history:H2.2-E13')
  assert.match(r.questions[0].prompt, /breakfast/)
  assert.match(r.parent.answer, /depend on one another/)
  // Without the staged concept, the set stands alone.
  assert.ok(attachQuestionSets(encounters).some(c => c.conceptId === 'encounter:different-jobs'))
})
