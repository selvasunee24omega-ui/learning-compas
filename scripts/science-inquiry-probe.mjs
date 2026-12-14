// Founder lab: how many child-phrased science questions find a science concept in draft preview.
// 'tuned' questions informed the everyday alias candidates; 'heldOut' were written before the aliases
// and measure how far they generalise. Diagnostics only, not approval.
import {readFileSync} from 'node:fs'
import {composeQuestionCollection} from '../.inquiry-test/question-led/questionCollection.js'
import {scienceDraftConcepts,mathDraftConcepts,withAliasCandidates,registryDraftConcepts,founderEncounterConcepts,attachQuestionSets,languageDraftConcepts,withPilotEncounters,historyDraftConcepts,candidateQuestionConcepts,societyDraftConcepts,makingDraftConcepts} from '../.inquiry-test/question-led/draftKnowledge.js'

const load = f => JSON.parse(readFileSync(new URL('../content/staging/' + f, import.meta.url)))
export const scienceStaging = () => ({
  concepts: load('science-concepts-v1.json'), inquiry: load('science-inquiry-consolidated-v1.json'),
  vocabulary: load('science-parent-vocabulary-consolidated-v1.json'), teaching: load('science-teaching-records-v1.json'),
  pedagogy: load('science-pedagogy-context-candidates.json'),
})
export const tuned = ['Why do seeds need water to grow?','How does a seed become a plant?','Why do leaves have different shapes?',
  'Why are leaves green?','Why does the car go faster down a steeper ramp?','Why does a ball roll down a slope?',
  'Why does my tea stay hot in a flask?','Why do we wear sweaters in winter?','Why does the Moon change shape?',
  'Why can we see the Moon in the daytime?','Why do some sounds sound high and some low?','How do we hear sounds?',
  'Why is the sky blue?','Why does it rain?','Where do rainbows come from?','Why does ice melt?','Why do things float in water?',
  'Why do magnets stick to the fridge?','How do plants drink water?','Why do we need to breathe?','Why does my heart beat?',
  'Why do cats have whiskers?','How do butterflies come from caterpillars?','Why do we have day and night?',
  'What makes the wind blow?','Why does a shadow change size?','How does a mirror work?','Why do volcanoes erupt?',
  'Why does bread rise?','Why do earthworms come out after rain?']
export const heldOut = ['Why do flowers smell nice?','Why do frogs live near water?','Why does a puddle disappear?','Why do clouds float?',
  'How do fish breathe underwater?','Why does salt disappear in water?','Why does a bicycle stop when I brake?',
  'Why do we feel cold after a bath?','What happens to the food we eat?','Why do dinosaurs not live now?','Why does an echo happen?',
  'Why do boats not sink?','How do birds build nests?','Why do some trees lose their leaves?','Why does the ground shake in an earthquake?',
  'Why does iron get rusty?','How do caterpillars turn into butterflies?','Why do we get sick from germs?','Why does a balloon go up?',
  'How far away is the Moon?']
export const drafts = () => attachQuestionSets(withPilotEncounters(withAliasCandidates([...scienceDraftConcepts(scienceStaging()), ...mathDraftConcepts(load('math-v1.json')),
  ...registryDraftConcepts(load('notion-inquiry-registry.json')), ...founderEncounterConcepts(load('founder-encounter-candidates.json')),
  ...languageDraftConcepts(load('notion-language-6-9.json'), load('language-question-candidates.json')), ...historyDraftConcepts(load('notion-history-6-9.json')), ...candidateQuestionConcepts(load('rel-inr-lif-question-candidates.json')), ...societyDraftConcepts(load('notion-society-6-9.json')), ...makingDraftConcepts(load('notion-making-6-9.json'))],
  load('everyday-alias-candidates.json')), load('llc45-pilot-review-manifest.json'), load('llc45-pilot-encounter-terms.json')))

if (import.meta.url === `file://${process.argv[1]}`) {
  const concepts = drafts()
  const run = list => list.map(words => { const r = composeQuestionCollection(words, concepts, 'draft-preview')
    return {words, status: r.status, concept: r.concept?.label, choices: r.choices?.map(c => c.label), first: r.questions?.[0]?.prompt} })
  const sum = rows => `${rows.filter(r => r.status === 'collection').length}/${rows.length}`
  const t = run(tuned), h = run(heldOut)
  console.log(JSON.stringify({tuned: sum(t), heldOut: sum(h), rows: {tuned: t, heldOut: h}}, null, 2))
}
