// Founder review build only (VITE_FOUNDER_PREVIEW=1). Assembles the same staged draft knowledge as
// scripts/founder-question-collection.mjs so the founder can review it inside the app. Never imported by the
// family build: the app loads this module only behind the build flag, so drafts are not in a family bundle.
import type { CollectionConcept } from './questionCollection'
import { scienceDraftConcepts, mathDraftConcepts, mathDraftNames, withAliasCandidates, registryDraftConcepts, founderEncounterConcepts, attachQuestionSets,
  languageDraftConcepts, withPilotEncounters, historyDraftConcepts, candidateQuestionConcepts, societyDraftConcepts, makingDraftConcepts } from './draftKnowledge'
import scienceConcepts from '../../content/staging/science-concepts-v1.json'
import scienceInquiry from '../../content/staging/science-inquiry-consolidated-v1.json'
import scienceVocabulary from '../../content/staging/science-parent-vocabulary-consolidated-v1.json'
import scienceTeaching from '../../content/staging/science-teaching-records-v1.json'
import sciencePedagogy from '../../content/staging/science-pedagogy-context-candidates.json'
import math from '../../content/staging/math-v1.json'
import registry from '../../content/staging/notion-inquiry-registry.json'
import encounters from '../../content/staging/founder-encounter-candidates.json'
import mathSets from '../../content/staging/math-question-sets.json'
import mathNames from '../../content/staging/math-concept-drafts.json'
import language from '../../content/staging/notion-language-6-9.json'
import languageQuestions from '../../content/staging/language-question-candidates.json'
import history from '../../content/staging/notion-history-6-9.json'
import relInrLif from '../../content/staging/rel-inr-lif-question-candidates.json'
import society from '../../content/staging/notion-society-6-9.json'
import making from '../../content/staging/notion-making-6-9.json'
import aliases from '../../content/staging/everyday-alias-candidates.json'
import pilot from '../../content/staging/llc45-pilot-review-manifest.json'
import pilotTerms from '../../content/staging/llc45-pilot-encounter-terms.json'

// The staged files are checked by their importers and tests; their shapes are passed through as the adapters expect.
const any = (x: unknown) => x as never
export function founderDraftConcepts(): CollectionConcept[] {
  return attachQuestionSets(withPilotEncounters(withAliasCandidates([
    ...scienceDraftConcepts(any({ concepts: scienceConcepts, inquiry: scienceInquiry, vocabulary: scienceVocabulary, teaching: scienceTeaching, pedagogy: sciencePedagogy })),
    ...mathDraftConcepts(any(math), mathDraftNames(any(mathNames))), ...registryDraftConcepts(any(registry)), ...founderEncounterConcepts(any(encounters)), ...founderEncounterConcepts(any(mathSets)),
    ...languageDraftConcepts(any(language), any(languageQuestions)), ...historyDraftConcepts(any(history)),
    ...candidateQuestionConcepts(any(relInrLif)), ...societyDraftConcepts(any(society)), ...makingDraftConcepts(any(making)),
  ], any(aliases)), any(pilot), any(pilotTerms)))
}
