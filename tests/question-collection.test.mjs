import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolveMention} from '../.inquiry-test/question-led/conceptMention.js'
import {composeQuestionCollection} from '../.inquiry-test/question-led/questionCollection.js'
import {scienceDraftConcepts,mathDraftConcepts,withAliasCandidates} from '../.inquiry-test/question-led/draftKnowledge.js'
import {decide,hazardTopicOnly} from '../.inquiry-test/inquiry.js'

const approved = (conceptId, terms, extra={}) => ({conceptId, label:conceptId.split(':').pop().replace(/-/g,' '), terms, status:'approved', source:'Synthetic reviewed fixture', authored:[], ...extra})
const concepts = [
  approved('gic-002:egg-structure',['hen','eggshell','egg']),
  approved('gic-004:ant-load',['ant','ants']),
  approved('gic-005:flocks',['birds fly together','bird flock']),
  approved('gic-003:ocean-plastic',['ocean plastic','plastic in the ocean']),
  approved('sci:light',['light','torch'],{label:'Light'}),
  approved('sci:shadow',['torch','shade'],{label:'Shadows'}),
]

test('a noun modifying a single-word term abstains instead of borrowing its concept', () => {
  assert.equal(resolveMention('How does a dragonfly egg survive heat?', concepts).kind, 'none')
  assert.equal(resolveMention('Why is an eggshell strong?', concepts).match.conceptId, 'gic-002:egg-structure')
  assert.equal(resolveMention("Why is a hen's egg strong?", concepts).match.conceptId, 'gic-002:egg-structure')
  assert.equal(resolveMention('Why is the big brown egg strong?', concepts).match.conceptId, 'gic-002:egg-structure')
})

test('paraphrase and plurals resolve; the longest specific term wins', () => {
  assert.equal(resolveMention('How does plastic reach the ocean?', concepts).match.conceptId, 'gic-003:ocean-plastic')
  assert.equal(resolveMention('How can ants carry heavy things?', concepts).match.conceptId, 'gic-004:ant-load')
  const birds = resolveMention('Why do birds fly together?', concepts)
  assert.equal(birds.match.conceptId, 'gic-005:flocks')
})

test('generic words alone never resolve, and ties are reported as ambiguous', () => {
  assert.equal(resolveMention('How could we save water?', concepts).kind, 'none')
  const tie = resolveMention('What happens with a torch?', concepts)
  assert.equal(tie.kind, 'ambiguous')
  assert.deepEqual(tie.candidates.map(c => c.conceptId).sort(), ['sci:light','sci:shadow'])
  const r = composeQuestionCollection('What happens with a torch?', concepts, 'released')
  assert.equal(r.status, 'ambiguous')
  assert.equal(r.choices.length, 2)
})

test('released mode never shows draft records; draft preview labels every item draft', () => {
  const draft = {conceptId:'sci:seasons', label:'Seasons', topic:'Seasons', terms:['winter'], status:'draft', source:'draft', authored:[{text:'Why might daylight last longer in some months?', purpose:'Explore'}]}
  // Released: no draft content; the parent gets thinking questions built from the question itself, with no answer.
  const rel = composeQuestionCollection('Why is it dark in winter?', [draft], 'released')
  assert.equal(rel.status, 'open')
  assert.ok(rel.questions.every(q => q.origin === 'composed' && !/daylight last longer/.test(q.prompt)))
  assert.equal(rel.parent.answer, undefined)
  const preview = composeQuestionCollection('Why is it dark in winter?', [draft], 'draft-preview')
  assert.equal(preview.status, 'collection')
  assert.ok(preview.questions.length >= 3)
  assert.ok(preview.questions.every(q => q.status === 'draft'))
})

test('safety: knowledge questions about hazards are welcome, dangerous actions are not', () => {
  for (const words of ['Can I touch a live electrical socket?','Can I drink bleach?','How to touch a live socket?','Let\'s light a fire','I want to swim in the ocean'])
    assert.equal(decide({text:words,ageBand:'6-9',readiness:'concrete',hazard:'unknown'}).invitation.id, 'safety', words)
  for (const words of ['How does electricity work?','How does plastic reach the ocean?','Why does fire need air?','Why are some snakes poisonous?'])
    assert.notEqual(decide({text:words,ageBand:'6-9',readiness:'concrete',hazard:'unknown'}).invitation.id, 'safety', words)
  // Severe topics and activity contexts keep the strict screen.
  for (const words of ['How do people hurt each other?','traffic','We plan to climb over the railing.'])
    assert.equal(decide({text:words,ageBand:'6-9',readiness:'concrete',hazard:'unknown'}).invitation.id, 'safety', words)
  assert.equal(hazardTopicOnly('How does electricity work?'), true)
})

test('hazard knowledge questions get talk-and-books questions only, with a parent note', () => {
  const electricity = approved('sci:circuits',['electricity'],{label:'Circuits'})
  const r = composeQuestionCollection('How does electricity work?', [electricity], 'released')
  assert.equal(r.status, 'collection')
  assert.ok(r.parent.safetyNote)
  assert.ok(r.questions.every(q => !/find out more|make or design|try|test/i.test(q.prompt)))
})

test('the child’s own words are repeated only when the question parses cleanly; names, I/you and insults never', () => {
  const hive = approved('sci:habitats',['hive'],{label:'Habitats'})
  const r = composeQuestionCollection('How do bees build a hive?', [hive], 'released')
  assert.equal(r.status, 'collection')
  assert.match(r.questions.map(q => q.prompt).join(' '), /bees build a hive/)
  assert.doesNotMatch(r.questions.map(q => q.prompt).join(' '), /LTP-|Living Thinking|practice/i)
  assert.ok(r.questions.every(q => /^[A-Z][^?!]*\?$/.test(q.prompt)))
  for (const words of ['Why does Riya build a hive?', 'Why do I build a hive?', 'Why do you build a hive?', 'Why do stupid bees build a hive?', 'Why do bees build a hive #2?']) {
    const t = composeQuestionCollection(words, [hive], 'released')
    assert.doesNotMatch((t.questions ?? []).map(q => q.prompt).join(' '), /Riya|stupid|#|\byou build\b|\bI build\b/, words)
  }
})

test('natural inquiry corpus: draft preview finds concepts for 18 of 24 without wrong matches', async () => {
  const {naturalInquiries} = await import('../scripts/natural-inquiry-corpus.mjs')
  const load = f => JSON.parse(readFileSync(new URL('../content/staging/' + f, import.meta.url)))
  const drafts = withAliasCandidates([...scienceDraftConcepts({concepts:load('science-concepts-v1.json'),inquiry:load('science-inquiry-consolidated-v1.json'),
    vocabulary:load('science-parent-vocabulary-consolidated-v1.json'),teaching:load('science-teaching-records-v1.json'),pedagogy:load('science-pedagogy-context-candidates.json')}),
    ...mathDraftConcepts(load('math-v1.json'))], load('everyday-alias-candidates.json'))
  const all = [...concepts.slice(0,4), approved('gic-006:thunder',['lightning','thunder']), ...drafts]
  const results = naturalInquiries.map(([, words]) => [words, composeQuestionCollection(words, all, 'draft-preview')])
  const by = Object.fromEntries(results)
  assert.ok(results.filter(([,r]) => r.status === 'collection' && r.questions.length).length >= 18)
  assert.equal(by['Can I touch a live electrical socket?'].status, 'safety')
  assert.equal(by['Can I drink bleach?'].status, 'safety')
  assert.notEqual(by['How does a dragonfly egg survive heat?'].concept?.conceptId, 'gic-002:egg-structure')
  assert.equal(by['Why do I feel jealous?'].status, 'gap') // no inferred emotion or private inner content
  assert.equal(by['How does the Sun make light?'].concept.label, 'Stars')
  assert.equal(by['Why does it get dark earlier in winter?'].concept.label, 'Seasons')
})
