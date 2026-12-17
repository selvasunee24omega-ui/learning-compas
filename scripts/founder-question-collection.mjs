// Founder lab: run the natural inquiry corpus through the MVP question-collection pipeline.
// 'released' uses the signed synthetic fixture only; 'draft-preview' adds staged draft science records,
// every item labelled draft. Neither mode is a release or an approval.
import {readFileSync} from 'node:fs'
import {composeQuestionCollection,packConcepts} from '../.inquiry-test/question-led/questionCollection.js'
import {scienceDraftConcepts,mathDraftConcepts,mathDraftNames,withAliasCandidates,registryDraftConcepts,founderEncounterConcepts,attachQuestionSets,languageDraftConcepts,withPilotEncounters,historyDraftConcepts,candidateQuestionConcepts,societyDraftConcepts,makingDraftConcepts} from '../.inquiry-test/question-led/draftKnowledge.js'
import {toolkitFixture,signToolkit} from '../tests/toolkit-fixture.mjs'
import {verifiedCandidate} from './editorial-release.mjs'
import {naturalInquiries} from './natural-inquiry-corpus.mjs'

const load = f => JSON.parse(readFileSync(new URL('../content/staging/' + f, import.meta.url)))
const {snapshot,ids,evidence} = toolkitFixture({allCases:true})
const released = packConcepts(verifiedCandidate(...signToolkit(snapshot,ids,evidence)).candidate)
const drafts = attachQuestionSets(withPilotEncounters(withAliasCandidates([...scienceDraftConcepts({
  concepts: load('science-concepts-v1.json'), inquiry: load('science-inquiry-consolidated-v1.json'),
  vocabulary: load('science-parent-vocabulary-consolidated-v1.json'), teaching: load('science-teaching-records-v1.json'),
  pedagogy: load('science-pedagogy-context-candidates.json'),
}), ...mathDraftConcepts(load('math-v1.json'), mathDraftNames(load('math-concept-drafts.json'))), ...registryDraftConcepts(load('notion-inquiry-registry.json')), ...founderEncounterConcepts(load('founder-encounter-candidates.json')), ...founderEncounterConcepts(load('math-question-sets.json')), ...languageDraftConcepts(load('notion-language-6-9.json'), load('language-question-candidates.json')), ...historyDraftConcepts(load('notion-history-6-9.json')), ...candidateQuestionConcepts(load('rel-inr-lif-question-candidates.json')), ...societyDraftConcepts(load('notion-society-6-9.json')), ...makingDraftConcepts(load('notion-making-6-9.json'))], load('everyday-alias-candidates.json')), load('llc45-pilot-review-manifest.json'), load('llc45-pilot-encounter-terms.json')))
const run = (mode, concepts) => naturalInquiries.map(([domain,words]) => {
  const r = composeQuestionCollection(words, concepts, mode)
  return {domain, words, status:r.status, concept:r.concept?.label, term:r.concept?.matchedTerm,
    questions:r.questions?.map(q=>q.prompt) ?? [], choices:r.choices?.map(c=>c.label), safetyNote:r.parent?.safetyNote}
})
const summary = rows => ({cases:rows.length, withQuestions:rows.filter(r=>r.questions.length).length,
  questions:rows.reduce((n,r)=>n+r.questions.length,0),
  status:rows.reduce((a,r)=>(a[r.status]=(a[r.status]??0)+1,a),{})})
const releasedRows = run('released', released)
const draftRows = run('draft-preview', [...released, ...drafts])
console.log(JSON.stringify({note:'Founder diagnostics only; synthetic signing and draft content are not approval.',
  released:{summary:summary(releasedRows),rows:releasedRows}, draftPreview:{summary:summary(draftRows),rows:draftRows}},null,2))
