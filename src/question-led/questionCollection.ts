// MVP question collection (founder scope decision, 10 Dec 2026).
// A parent submits an inquiry; the engine returns a collection of grounded questions the parent can
// choose from and use offline. The internal Living Thinking Practices decide which kinds of question
// are offered; their labels and branch IDs are internal and never shown as a taxonomy.
//
// Two content modes:
//  - 'released': approved records only. This is the only mode a family-facing build may use.
//  - 'draft-preview': approved and draft records, every item labelled draft. For the founder lab only,
//    so the founder can see and review what the knowledge base produces before approval.
import type { Pack } from '../pedagogy.js'
import type { PracticeId } from '../thinking-practices.js'
import { decide, hazardTopicOnly } from '../inquiry.js'
import { validateFacilitationQuestion } from '../facilitation.js'
import { resolveMention, stem, tokens, contentStems, type ConceptTerms } from './conceptMention.js'

export type ContentMode = 'released' | 'draft-preview'
export type RecordStatus = 'approved' | 'draft'
export type CollectionConcept = ConceptTerms & {
  readonly status: RecordStatus
  readonly source: string
  readonly topic?: string
  readonly authored: readonly { readonly text: string; readonly purpose: string; readonly practice?: PracticeId }[]
  /** Concept-specific safety guidance for the parent, shown with the collection. */
  readonly safety?: string
  readonly practices?: readonly PracticeId[]
  /** false: show only authored questions (relationship and self-inquiry encounters). */
  readonly composedPrompts?: boolean
  readonly understanding?: string
  readonly misconception?: string
  readonly tryTogether?: string
  readonly vocabulary?: readonly string[]
  readonly conversationExample?: string
}
export type CollectionItem = {
  prompt: string
  purpose: string
  practice: PracticeId
  origin: 'authored' | 'composed'
  status: RecordStatus
  source: string
}
export type QuestionCollection =
  | { status: 'safety'; mode: ContentMode; message: string }
  | { status: 'gap'; mode: ContentMode; message: string }
  | { status: 'ambiguous'; mode: ContentMode; message: string; choices: { conceptId: string; label: string }[] }
  | {
      status: 'collection'; mode: ContentMode
      concept: { conceptId: string; label: string; matchedTerm: string; status: RecordStatus; source: string }
      questions: CollectionItem[]
      parent: { understanding?: string; commonIdea?: string; tryTogether?: string; vocabulary?: readonly string[]; conversationExample?: string; safetyNote?: string }
      related: { conceptId: string; label: string }[]
    }

// Original LLC prompts. {t} is either a reviewed concept label or the single inquiry word that matched a
// reviewed term (with the determiner the parent used); arbitrary child text is never interpolated.
//  core: offered for every resolved concept; concrete: only when the topic is the family's own noun;
//  contextual: only when the knowledge base marks that practice as relevant to the concept.
type Template = { practice: PracticeId; purpose: string; prompt: (t: string) => string; use: 'core' | 'concrete' | 'contextual'; handsOn?: boolean }
const templates: readonly Template[] = [
  { practice: 'LTP-02', use: 'core', purpose: 'Start from what your child already knows', prompt: t => `What do you already know about ${t}?` },
  { practice: 'LTP-03', use: 'core', purpose: 'Find the question your child cares about', prompt: t => `What would you most like to find out about ${t}?` },
  { practice: 'LTP-01', use: 'core', purpose: 'Notice details', prompt: t => `What have you noticed about ${t}?` },
  { practice: 'LTP-05', use: 'concrete', purpose: 'Connect to something familiar', prompt: t => `What ${plural(t) ? 'do' : 'does'} ${t} remind you of?` },
  { practice: 'LTP-06', use: 'contextual', purpose: 'Look beneath the surface', prompt: () => 'What might be happening that we cannot see?' },
  { practice: 'LTP-04', use: 'contextual', purpose: 'Consider other possibilities', prompt: () => 'What other ideas could explain this?' },
  { practice: 'LTP-08', use: 'contextual', purpose: 'Think about others affected', prompt: t => `Who or what else might be affected by ${t}?` },
  { practice: 'LTP-11', use: 'contextual', purpose: 'Imagine, make and design', prompt: t => `What could we make or design using an idea from ${t}?`, handsOn: true },
  { practice: 'LTP-07', use: 'core', purpose: 'Find out through safe evidence', prompt: t => `How could we safely find out more about ${t}?`, handsOn: true },
]
const verbish = /\b(fly|flies|flying|together|is|are|make|makes|build|builds|work|works|go|goes|grow|grows|carry|carries|live|lives|survive|share|save|earlier|dark)\b/i
const proper = new Set(['Moon', 'Sun', 'Earth', 'Newton', 'India'])
// 'ants', 'penguins' take 'do'; 'a hive', 'electricity', 'the Sun' take 'does'.
const plural = (t: string) => { const w = t.split(' '); return w.length === 1 && /[^su]s$/.test(w[0]) }
// 'my' and 'your' are left out: the parent asks the child, so they would point at the wrong person. 'our' is shared.
const determiners = new Set(['a', 'an', 'the', 'this', 'that', 'these', 'those', 'our'])
// People are never the topic of a question ('What do you already know about Paati?').
const people = new Set('paati patti thatha amma appa grandma grandpa grandmother grandfather grandparent mother father mom mum dad brother sister friend teacher aunt uncle cousin baby'.split(' '))
const nounLike = (s: string) => /^[a-zA-Z]+(?: [a-zA-Z]+){0,2}$/.test(s) && !verbish.test(s)

/** The family's own word for the matched term, with their determiner: "a hive", "the Sun", "ants". */
function inquiryTopic(words: string, term: string): string | null {
  const parts = tokens(term).map(stem)
  if (parts.length !== 1) return null
  const raw = words.normalize('NFKC').replace(/[^A-Za-z\s'’-]/g, ' ').split(/\s+/).filter(Boolean)
  const at = raw.findIndex(w => stem(w.toLowerCase().replace(/['’]s$/, '')) === parts[0])
  if (at < 0) return null
  const word = raw[at].replace(/['’]s$/, '')
  if (!nounLike(word.toLowerCase()) || people.has(stem(word.toLowerCase()))) return null
  // Keep the family's determiner, also across one describing word ('a steeper ramp' -> 'a ramp').
  const before = [raw[at - 1], raw[at - 2]].map(w => w?.toLowerCase()).find(w => w && determiners.has(w))
  const shown = proper.has(word[0].toUpperCase() + word.slice(1).toLowerCase()) ? word[0].toUpperCase() + word.slice(1).toLowerCase() : word.toLowerCase()
  return before && determiners.has(before) ? `${before} ${shown}` : shown
}
function labelTopic(concept: CollectionConcept): string | null {
  const label = (concept.topic ?? concept.label ?? '').split(/\s+/).map((w, i) => (i === 0 && !proper.has(w)) ? w.toLowerCase() : w).join(' ').trim()
  return nounLike(label) ? label : null
}

export function composeQuestionCollection(words: string, concepts: readonly CollectionConcept[], mode: ContentMode, limit = 8): QuestionCollection {
  const safety = decide({ text: words, ageBand: '6-9', readiness: 'concrete', hazard: 'unknown' })
  if (safety.invitation.id === 'safety') return { status: 'safety', mode, message: safety.invitation.prompt }
  if (!words.trim()) return { status: 'gap', mode, message: 'Write what your child noticed, asked or wondered.' }
  const eligible = concepts.filter(c => c.status === 'approved' || (mode === 'draft-preview' && c.status === 'draft'))
  const mention = resolveMention(words, eligible)
  if (mention.kind === 'none') return { status: 'gap', mode, message: 'There is no reviewed knowledge for this yet. You can still listen, wonder together, or look it up with your child.' }
  if (mention.kind === 'ambiguous') return {
    status: 'ambiguous', mode, message: 'This could be about more than one idea. Choose the one that fits.',
    choices: mention.candidates.map(c => ({ conceptId: c.conceptId, label: c.label ?? c.term })),
  }
  const concept = eligible.find(c => c.conceptId === mention.match.conceptId)!
  const hazard = hazardTopicOnly(words)
  const items: CollectionItem[] = []
  const seen = new Set<string>()
  const add = (item: CollectionItem) => {
    const key = item.prompt.toLowerCase()
    if (seen.has(key) || !validateFacilitationQuestion({ prompt: item.prompt, anchor: 'puzzle', reason: item.purpose })) return
    seen.add(key); items.push(item)
  }
  // Authored questions that share a content word with the inquiry (or its matched term) come first;
  // authored questions about another facet of the concept follow the composed prompts.
  const inquiryStems = new Set([...contentStems(words), ...contentStems(mention.match.term)])
  const later: CollectionItem[] = []
  // Direct match: the concept's own label or vocabulary. Indirect: an everyday-word alias or verb led here,
  // so its authored questions may be about another facet and must earn their place by relevance.
  const same = (a: string) => contentStems(a).join(' ') === contentStems(mention.match.term).join(' ')
  const byLabel = !(concept.aliases ?? []).some(same) && !(concept.verbs ?? []).some(same)
  for (const a of concept.authored) {
    if (hazard && /\b(try|test|experiment|touch|mix|heat|light|measure)\b/i.test(a.text)) continue
    // Authored questions may be longer than composed ones; check shape, not the 14-word composed limit.
    if (!/^[A-Z][^?!]*\?$/.test(a.text.trim()) || seen.has(a.text.toLowerCase())) continue
    seen.add(a.text.toLowerCase())
    // A match on the concept's own label means its authored questions are about exactly this; the
    // relevance check only applies when an everyday term or alias led to the concept.
    const onTopic = byLabel || contentStems(a.text).some(s => inquiryStems.has(s))
    const item: CollectionItem = { prompt: a.text.trim(), purpose: onTopic ? (a.purpose || 'Explore the idea') : 'A related idea from this topic', practice: a.practice ?? 'LTP-03', origin: 'authored', status: concept.status, source: concept.source }
    ;(onTopic ? items : later).push(item)
  }
  // A verb the family used ('spell') is not a topic to ask about; fall back to the concept's own topic.
  const concrete = (concept.verbs ?? []).some(same) ? null : inquiryTopic(words, mention.match.term)
  const topic = concrete ?? labelTopic(concept)
  if (topic && concept.composedPrompts !== false) {
    const relevant = new Set(concept.practices ?? [])
    for (const tpl of templates) {
      if (hazard && tpl.handsOn) continue
      if (tpl.use === 'concrete' && !concrete) continue
      if (tpl.use === 'contextual' && !relevant.has(tpl.practice)) continue
      add({ prompt: tpl.prompt(topic), purpose: tpl.purpose, practice: tpl.practice, origin: 'composed', status: concept.status, source: concept.source })
    }
  }
  items.push(...later.filter(l => !items.some(i => i.prompt === l.prompt)))
  if (!items.length) return { status: 'gap', mode, message: `We found ${concept.label ?? mention.match.term}, but there are no questions for it yet.` }
  return {
    status: 'collection', mode,
    concept: { conceptId: concept.conceptId, label: concept.label ?? mention.match.term, matchedTerm: mention.match.term, status: concept.status, source: concept.source },
    questions: items.slice(0, limit),
    parent: {
      understanding: concept.understanding,
      commonIdea: concept.misconception,
      tryTogether: hazard ? undefined : concept.tryTogether,
      vocabulary: concept.vocabulary,
      conversationExample: concept.conversationExample,
      safetyNote: [hazard ? 'Explore this through talk, books and pictures only. Keep hands-on trials away from the hazard itself.' : '', concept.safety ?? ''].filter(Boolean).join(' ') || undefined,
    },
    related: mention.alternatives.map(a => ({ conceptId: a.conceptId, label: a.label ?? a.term })),
  }
}

/** Approved 6–9 offerings from an authenticated release pack, as collection concepts. */
export function packConcepts(pack: Pack): CollectionConcept[] {
  const byConcept = new Map<string, CollectionConcept & { authored: { text: string; purpose: string }[]; terms: string[] }>()
  for (const o of pack.offerings) {
    if (o.status !== 'approved' || o.band !== '6-9' || !o.source.trim()) continue
    const label = o.conceptId.split(':').pop()!.replace(/-/g, ' ')
    const entry = byConcept.get(o.conceptId) ?? { conceptId: o.conceptId, label, terms: [], status: 'approved' as const, source: o.source, authored: [] }
    entry.terms.push(...o.terms)
    for (const id of o.resourceIds ?? (o.resourceId ? [o.resourceId] : [])) {
      const r = pack.resources.find(x => x.id === id)
      if (!r || r.status !== 'approved' || r.safe !== true) continue
      for (const q of [r.detail?.discovery?.question, r.detail?.followUp]) {
        if (typeof q === 'string' && /\?\s*$/.test(q)) entry.authored.push({ text: q.trim(), purpose: 'From a reviewed resource' })
      }
    }
    byConcept.set(o.conceptId, entry)
  }
  return [...byConcept.values()]
}
