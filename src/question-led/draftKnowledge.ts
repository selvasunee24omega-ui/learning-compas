// Founder-lab adapter: builds draft collection concepts from staged science records.
// Draft content only. Callers must use ContentMode 'draft-preview'; the 'released' mode filters every
// record produced here out. Not imported by the family-facing app.
import type { PracticeId } from '../thinking-practices.js'
import type { CollectionConcept } from './questionCollection.js'

type Records<T> = { records: readonly T[] }
export type ScienceStaging = {
  concepts: { concepts: readonly { id: string; label: string; status: string }[] }
  inquiry: Records<{ conceptId: string; questions: readonly { text: string; purpose: string }[]; source: string }>
  vocabulary: Records<{ conceptId: string; disciplinary: readonly string[]; conversationExample?: string }>
  teaching: Records<{ conceptId: string; fields: Record<string, string> }>
  pedagogy: Records<{ conceptId: string; practiceBranchCandidates: readonly string[] }>
}

export function scienceDraftConcepts(s: ScienceStaging): CollectionConcept[] {
  const by = <T extends { conceptId: string }>(r: Records<T>) => new Map(r.records.map(x => [x.conceptId, x]))
  const inquiry = by(s.inquiry), vocab = by(s.vocabulary), teaching = by(s.teaching), pedagogy = by(s.pedagogy)
  return s.concepts.concepts.map(c => {
    const q = inquiry.get(c.id), v = vocab.get(c.id), t = teaching.get(c.id)?.fields ?? {}
    const practices = [...new Set((pedagogy.get(c.id)?.practiceBranchCandidates ?? []).map(b => b.split(':')[0] as PracticeId))]
    return {
      conceptId: c.id, label: c.label, topic: c.label, status: 'draft' as const,
      terms: v?.disciplinary ?? [],
      source: q?.source ?? 'Notion science teaching records (draft)',
      authored: (q?.questions ?? []).map(x => ({ text: x.text, purpose: x.purpose })),
      practices,
      understanding: t['Understanding'],
      misconception: t['Misconception'],
      tryTogether: t['Encounter'],
      vocabulary: v?.disciplinary,
      conversationExample: v?.conversationExample,
    }
  })
}

export type MathStaging = {
  concepts: readonly { id: string; label: string; status: string }[]
  offerings: readonly { conceptId: string; band: string; triage: string; target: string }[]
}
/** Maths concepts with an essential, core or discovery 6–9 offering, as draft collection concepts. */
// Some maths registry rows are named after their materials ("place-value cards", "fraction strips"), and rows with
// lower-case names are skipped as representations. Concepts the LLC-45 pilot chose as canonical are kept, under the
// concept's plain name, so everyday questions can reach them.
const pilotMathNames: Record<string, string> = { 'math:N18': 'Place value', 'math:N58': 'Fractions', 'math:N41': 'Equal groups' }
/** names: clearer names for concepts whose registry label is a material (math-concept-drafts.json), drafted by Claude. */
export function mathDraftConcepts(m: MathStaging, names: Record<string, string> = {}): CollectionConcept[] {
  const name = (id: string) => pilotMathNames[id] ?? names[id]
  const focus = new Map(m.offerings.filter(o => o.band === '6-9' && ['E', 'C', 'D'].includes(o.triage)).map(o => [o.conceptId, o.target]))
  return m.concepts.filter(c => focus.has(c.id) && (/^[A-Z]/.test(c.label) || name(c.id))).map(c => ({
    conceptId: c.id, label: name(c.id) ?? c.label, topic: name(c.id) ?? c.label, status: 'draft' as const, terms: [],
    source: 'Notion Mathematics Essential Foundations Map (draft)', authored: [],
    understanding: `Ages 6–9 focus: ${focus.get(c.id)}.`,
  }))
}

export type AliasCandidates = { records: readonly { conceptId: string; aliases: readonly string[]; verbs?: readonly string[]; status: string }[] }
/** Adds founder-review alias candidates as extra matching terms. Draft concepts only. */
export function withAliasCandidates(concepts: readonly CollectionConcept[], aliases: AliasCandidates): CollectionConcept[] {
  const extra = new Map<string, { terms: string[]; verbs: string[] }>()
  for (const r of aliases.records) if (r.status === 'draft') {
    const e = extra.get(r.conceptId) ?? { terms: [], verbs: [] }
    e.terms.push(...r.aliases); e.verbs.push(...(r.verbs ?? [])); extra.set(r.conceptId, e)
  }
  return concepts.map(c => {
    const e = extra.get(c.conceptId)
    return c.status === 'draft' && e ? { ...c, aliases: [...(c.aliases ?? []), ...e.terms], verbs: [...(c.verbs ?? []), ...e.verbs] } : c
  })
}

export type NotionRegistry = { records: readonly { conceptId: string; label: string; practice: string; context: string; question: string;
  vocabulary: { word: string; meaning: string; example: string }; status: string; source: string }[] }
/** Authored Notion registry rows (LLC-90) as draft collection concepts: one per registry subkey. */
export function registryDraftConcepts(r: NotionRegistry): CollectionConcept[] {
  return r.records.filter(x => x.status === 'draft').map(x => ({
    conceptId: x.conceptId, label: x.label, topic: x.label, status: 'draft' as const,
    // Vocabulary identifies the concept unless it is an everyday word with several senses; those are
    // excluded centrally in conceptMention's generic list (R2.2-B7 word-sense finding).
    terms: x.vocabulary.word.split(';').map(w => w.trim()).filter(Boolean), source: x.source,
    authored: [{ text: x.question, purpose: 'Authored in the founder registry' }],
    practices: [x.practice as PracticeId],
    tryTogether: x.context,
    vocabulary: [x.vocabulary.word],
    understanding: `${x.vocabulary.word}: ${x.vocabulary.meaning}. ${x.vocabulary.example}`,
  }))
}

export type FounderEncounters = { records: readonly { id: string; label: string; topic?: string; terms: readonly string[]; source: string
  questions: readonly { text: string; practice: string; purpose?: string; focus?: readonly string[]; start?: boolean; handsOn?: boolean; before?: string
    followUps?: readonly { when: string; ask: string }[] }[]
  answer?: string; representation?: string; misconception?: string; vocabulary?: readonly string[]; relatedConcepts?: readonly string[]
  /** A staged concept this set belongs to; attachQuestionSets merges it there instead of adding a rival concept. */
  attachTo?: string
  tryTogether?: string; safety?: string; status: string }[] }
/** Founder-described and draft-authored encounter guidance (e.g. the handover's bee-hive example) as draft concepts. */
export function founderEncounterConcepts(f: FounderEncounters): CollectionConcept[] {
  return f.records.filter(r => r.status === 'draft').map(r => ({
    conceptId: r.id, label: r.label, topic: r.topic, status: 'draft' as const, terms: r.terms, source: r.source,
    authored: r.questions.map(q => ({ text: q.text, purpose: q.purpose ?? 'From founder encounter guidance', practice: q.practice as PracticeId,
      ...(q.focus ? { focus: q.focus } : {}), ...(q.start ? { start: true } : {}),
      // Encounter sets mark every hands-on question, so the absence of a mark is meaningful here.
      handsOn: Boolean(q.handsOn),
      ...(q.before ? { before: q.before } : {}), ...(q.followUps ? { followUps: q.followUps } : {}) })),
    practices: [...new Set(r.questions.map(q => q.practice as PracticeId))],
    answer: r.answer, representation: r.representation, misconception: r.misconception, vocabulary: r.vocabulary,
    tryTogether: r.tryTogether, safety: r.safety, ...(r.attachTo ? { attachTo: r.attachTo } : {}),
  }))
}

/** Merges question sets marked `attachTo` into that concept when it is present, so one concept carries
 * its questions instead of two concepts competing for the same inquiry. Sets whose target is absent stay standalone. */
export function attachQuestionSets(concepts: readonly (CollectionConcept & { attachTo?: string })[]): CollectionConcept[] {
  const ids = new Set(concepts.map(c => c.conceptId))
  const sets = new Map(concepts.filter(c => c.attachTo && ids.has(c.attachTo)).map(c => [c.attachTo!, c]))
  return concepts.filter(c => !(c.attachTo && ids.has(c.attachTo))).map(c => {
    const set = sets.get(c.conceptId)
    if (!set) return c
    // A founder-reviewed pilot question keeps the lead; otherwise the set's starting question leads.
    const pilot = c.authored.filter(a => a.purpose.startsWith('LLC-45 pilot'))
    const setQs = pilot.length ? set.authored.map(a => ({ ...a, start: false })) : set.authored
    return { ...c, terms: [...new Set([...c.terms, ...set.terms])], authored: [...pilot, ...setQs, ...c.authored.filter(a => !pilot.includes(a))],
      answer: set.answer ?? c.answer, representation: set.representation ?? c.representation,
      safety: [c.safety, set.safety].filter(Boolean).join(' ') || undefined, source: `${c.source}; questions: ${set.source}` }
  })
}

export type LanguageStaging = { records: readonly { conceptId: string; label: string; definition: string; model: string; transfer: string;
  evidence: string; status: string; source: string }[] }
// Keys whose offerings touch hearing, speech, decoding or handwriting: the Atlas safeguards ask that persistent
// concerns go to a qualified professional and that the app never diagnoses.
const languageProfessionalNote = new Set(['004', '005', '006', '007', '008', '015', '024', '035'].map(k => `language:CAND-LAN-${k}`))
/** Atlas L2.3 language offerings (ages 6–9) as draft collection concepts, with drafted question candidates and plain topics. */
export type LanguageQuestionCandidates = { records: readonly { conceptId: string; topic: string; questions: readonly string[]; status: string }[] }
export function languageDraftConcepts(s: LanguageStaging, candidates?: LanguageQuestionCandidates): CollectionConcept[] {
  const drafted = new Map((candidates?.records ?? []).filter(c => c.status === 'draft').map(c => [c.conceptId, c]))
  return s.records.filter(r => r.status === 'draft').map(r => ({
    conceptId: r.conceptId, label: r.label, topic: drafted.get(r.conceptId)?.topic ?? r.label.toLowerCase(), status: 'draft' as const,
    terms: [], source: r.source,
    authored: (drafted.get(r.conceptId)?.questions ?? []).map(text => ({ text, purpose: 'Drafted question; founder review' })),
    understanding: r.definition, tryTogether: r.model, misconception: r.evidence,
    safety: languageProfessionalNote.has(r.conceptId)
      ? 'If difficulties with hearing, speech, reading or writing persist, talk to a qualified professional. Learning Compass does not assess or diagnose.'
      : undefined,
  }))
}

export type PilotManifest = { encounters: readonly { encounterKey: string; title: string; canonicalCandidate: string | null; invitation: string;
  evidence: string; status: string }[] }
export type PilotTerms = { attach: Record<string, string>; noComposedPrompts: readonly string[];
  /** Pilot questions tied to one setting ('leaves') lead only when the family's question mentions it; the founder's wording is kept. */
  questionFocus?: Record<string, readonly string[]>;
  records: readonly { encounterKey: string; terms: readonly string[]; verbs?: readonly string[] }[] }
/** The questions an encounter invitation already asks, verbatim; text before a colon is a stage direction. */
export function invitationQuestions(invitation: string): string[] {
  return (invitation.match(/[^.?!]*\?/g) ?? []).map(s => s.split(':').pop()!.trim()).filter(s => /^[A-Z][^?!]*\?$/.test(s))
}
const pilotTarget = (e: PilotManifest['encounters'][number], terms: PilotTerms) =>
  terms.attach[e.encounterKey] ?? (e.canonicalCandidate ? (e.canonicalCandidate.startsWith('SCI-') ? 'science:' : 'math:') + e.canonicalCandidate : undefined)
/** LLC-45 pilot encounters (draft) in the collection: attached to their canonical candidate when that concept is present,
 * otherwise as their own encounter concept. Invitation questions lead; the invitation becomes what to try together. */
export function withPilotEncounters(concepts: readonly CollectionConcept[], manifest: PilotManifest, terms: PilotTerms): CollectionConcept[] {
  const words = new Map(terms.records.map(r => [r.encounterKey, r]))
  const byId = new Map(concepts.map(c => [c.conceptId, c]))
  const extra: CollectionConcept[] = []
  for (const e of manifest.encounters.filter(x => x.status === 'draft')) {
    const focus = terms.questionFocus?.[e.encounterKey]
    const authored = invitationQuestions(e.invitation).map(text => ({ text, purpose: 'LLC-45 pilot encounter (draft)', ...(focus ? { focus } : {}) }))
    const w = words.get(e.encounterKey)
    const target = pilotTarget(e, terms)
    const host = target ? byId.get(target) : undefined
    if (host && host.status === 'draft') {
      byId.set(host.conceptId, { ...host, authored: [...authored, ...host.authored.filter(a => !authored.some(b => b.text === a.text))],
        aliases: [...(host.aliases ?? []), ...(w?.terms ?? [])], verbs: [...(host.verbs ?? []), ...(w?.verbs ?? [])], tryTogether: e.invitation })
      continue
    }
    extra.push({ conceptId: `encounter:${e.encounterKey}`, label: e.title, topic: e.title.toLowerCase(), status: 'draft', terms: [],
      aliases: [...(w?.terms ?? [])], verbs: [...(w?.verbs ?? [])], source: 'LLC-45 pilot review manifest (draft)', authored,
      composedPrompts: terms.noComposedPrompts.includes(e.encounterKey) ? false : undefined,
      tryTogether: e.invitation, understanding: e.evidence })
  }
  return [...concepts.map(c => byId.get(c.conceptId)!), ...extra]
}

export type HistoryStaging = { records: readonly { conceptId: string; label: string; intention: string; parentPrompt: string;
  correctedInstruction: string; misconception: string; evidence?: string; vocabulary?: readonly string[]; status: string }[]; source: string }
/** Atlas H2.2 history and geography specifications (ages 6–9). The specification's parent prompt is the authored question;
 * the corrected instruction (H2.2-R) is what to try together. Multi-word vocabulary matches; single words need an alias. */
export function historyDraftConcepts(s: HistoryStaging): CollectionConcept[] {
  return s.records.filter(r => r.status === 'draft').map(r => ({
    conceptId: r.conceptId, label: r.label, status: 'draft' as const, source: s.source,
    topic: r.label.replace(/\b(historical|geographical|geography|cartographic)\b/gi, '').replace(/\s+/g, ' ').trim().toLowerCase(),
    terms: (r.vocabulary ?? []).filter(w => w.includes(' ')),
    authored: [{ text: r.parentPrompt, purpose: 'Atlas H2.2 parent prompt (draft)' }],
    understanding: r.intention, tryTogether: r.correctedInstruction, misconception: r.misconception,
  }))
}

export type QuestionCandidates = { records: readonly { conceptId: string; label: string; topic: string; questions: readonly string[];
  aliases: readonly string[]; verbs: readonly string[]; composedPrompts: boolean; safety: string; status: string }[] }
/** Drafted questions for relationships, self-inquiry and practical life (founder-requested, founder review pending).
 * Only these drafted questions are shown; composed prompts stay off until review. */
export function candidateQuestionConcepts(s: QuestionCandidates): CollectionConcept[] {
  return s.records.filter(r => r.status === 'draft').map(r => ({
    conceptId: r.conceptId, label: r.label, topic: r.topic, status: 'draft' as const, source: 'Claude-drafted question candidates (founder review pending)',
    terms: [], aliases: [...r.aliases], verbs: [...r.verbs],
    authored: r.questions.map((text, i) => ({ text, purpose: 'Drafted question; founder review', ...(i === 0 ? { start: true } : {}) })),
    composedPrompts: r.composedPrompts ? undefined : false, safety: r.safety,
  }))
}

export type SocietyStaging = { records: readonly { conceptId: string; label: string; knowledge: string; invitation: string;
  misconception: string; status: string }[]; source: string; safeguards: string }
// Attention and motivation are owned by self-inquiry (CAND-INR-003, -007); their society rows stay as knowledge without labels to match.
const sharedWithSelfInquiry = new Set(['society:R3-attention', 'society:R3-motivation'])
/** Atlas social sciences R3 (ages 6–9) as draft concepts: parent knowledge, a fictional invitation and the misconception.
 * No authored questions: the engine builds them from the family's own words. */
export function societyDraftConcepts(s: SocietyStaging): CollectionConcept[] {
  return s.records.filter(r => r.status === 'draft').map(r => ({
    conceptId: r.conceptId, label: r.label, topic: r.label.toLowerCase(), status: 'draft' as const, source: s.source,
    terms: sharedWithSelfInquiry.has(r.conceptId) ? [] : [r.label], authored: [],
    understanding: r.knowledge, tryTogether: r.invitation, misconception: r.misconception,
    safety: 'Use fictional examples. Never ask about or label anyone’s citizenship, beliefs or family circumstances.',
  }))
}

export type MakingStaging = { records: readonly { conceptId: string; label: string; definition: string; terms: readonly string[];
  offering: string; safety: string; goldenInquiry?: string; status: string }[]; source: string }
/** Atlas D07 P1–P3 explanatory seeds (practical making, ages 6–9) as draft concepts. Found only by their reviewed everyday terms;
 * the Atlas golden inquiry, where there is one, is the authored question. */
export function makingDraftConcepts(s: MakingStaging): CollectionConcept[] {
  return s.records.filter(r => r.status === 'draft').map(r => ({
    conceptId: r.conceptId, label: r.label, topic: r.label.toLowerCase(), status: 'draft' as const, source: s.source,
    terms: [...r.terms], authored: r.goldenInquiry ? [{ text: r.goldenInquiry, purpose: 'Atlas D07 golden inquiry candidate (draft)' }] : [],
    understanding: r.definition, tryTogether: `Age 6–9 offerings: ${r.offering}.`, safety: r.safety,
  }))
}

/** Names from math-concept-drafts.json, for mathDraftConcepts. */
export const mathDraftNames = (drafts: { records: { conceptId: string; name?: string }[] }): Record<string, string> =>
  Object.fromEntries(drafts.records.filter(r => r.name).map(r => [r.conceptId, r.name!]))
