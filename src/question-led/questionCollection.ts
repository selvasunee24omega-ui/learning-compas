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
/** What the parent can try next, depending on what the child says. Contingent, never a script. */
export type FollowUp = { readonly when: string; readonly ask: string }
export type AuthoredQuestion = {
  readonly text: string; readonly purpose: string; readonly practice?: PracticeId
  /** Words of the inquiry this question answers to (e.g. 'rain'). Questions on the inquiry's focus lead. */
  readonly focus?: readonly string[]
  /** A good first question for this focus: concrete, open and answerable from what the child can see or already knows. */
  readonly start?: boolean
  readonly followUps?: readonly FollowUp[]
  /** Share this picture, model or explanation before asking (mechanisms the child cannot see). */
  readonly before?: string
  readonly handsOn?: boolean
}
export type CollectionConcept = ConceptTerms & {
  readonly status: RecordStatus
  readonly source: string
  readonly topic?: string
  readonly authored: readonly AuthoredQuestion[]
  /** Concept-specific safety guidance for the parent, shown with the collection. */
  readonly safety?: string
  readonly practices?: readonly PracticeId[]
  /** false: show only authored questions (relationship and self-inquiry encounters). */
  readonly composedPrompts?: boolean
  /** A short, accurate answer to the inquiry for the parent, given first. Preferred over `understanding`. */
  readonly answer?: string
  /** A picture, model or representation to share before asking about what cannot be seen. */
  readonly representation?: string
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
  /** The suggested first question. Exactly one item in a collection carries it. */
  start?: boolean
  followUps: FollowUp[]
  before?: string
}
export type InquiryKind = 'why' | 'how' | 'compare' | 'classify' | 'inside' | 'human' | 'design' | 'problem' | 'open'
export type QuestionCollection =
  | { status: 'safety'; mode: ContentMode; message: string }
  | { status: 'gap'; mode: ContentMode; message: string }
  | { status: 'ambiguous'; mode: ContentMode; message: string; choices: { conceptId: string; label: string }[] }
  | {
      status: 'collection'; mode: ContentMode; kind: InquiryKind
      concept: { conceptId: string; label: string; matchedTerm: string; status: RecordStatus; source: string }
      questions: CollectionItem[]
      parent: { answer?: string; showFirst?: string; understanding?: string; commonIdea?: string; tryTogether?: string; vocabulary?: readonly string[]; conversationExample?: string; safetyNote?: string; howToUse: readonly string[] }
      related: { conceptId: string; label: string }[]
    }

// How to use the collection offline. Shown with every collection (pedagogy: answer on request, one
// question at a time, wait, follow the child's reply, permission to stop).
export const howToUse = [
  'Start with the first question, or any one that fits the moment. One question at a time.',
  'Wait. Silence is thinking time. Then follow what your child says, not the list.',
  'If your child asks for the answer, give it simply, then ask what they make of it.',
  'Stop whenever your child wants to. An unanswered wonder can wait for another day.',
] as const

/** What kind of thinking the inquiry asks for. Shapes which composed questions are offered and in what order. */
export function inquiryKind(words: string): InquiryKind {
  const w = words.normalize('NFKC').toLowerCase().trim()
  if (/\b(invent|design|build|make|create)\b/.test(w) && /\b(could|can|should|shall) (we|i)\b/.test(w)) return 'design'
  if (/\b(inside|made of|made from)\b/.test(w)) return 'inside'
  if (/\b(before|after)\b/.test(w) || /\b(soft|hard|crispy|crunchy|hot|cold|light|heavy|big|small|wet|dry)\b.*\band\b.*\b(soft|hard|crispy|crunchy|hot|cold|light|heavy|big|small|wet|dry)\b/.test(w)) return 'compare'
  if (/^why (is|are) (an? |the )?[a-z]+ (an? )?(birds?|animals?|insects?|mammals?|reptiles?|fish|plants?|fruits?|vegetables?|planets?|stars?|metals?)\b/.test(w)) return 'classify'
  if (/^(why|how) do (we|people|grown-ups|adults)\b/.test(w) || /\b(earn|money|paid|jobs?|salary)\b/.test(w)) return 'human'
  if (/^how (can|could|should|shall|do) (we|i)\b/.test(w)) return 'problem'
  if (/^why\b/.test(w)) return 'why'
  if (/^how\b/.test(w)) return 'how'
  return 'open'
}

// Original LLC prompts. `t` is the family's own matched noun ("a ramp", "ants", "the Sun"), or null.
// Arbitrary child text is never interpolated, and abstract concept labels are never used as a topic
// ("What have you noticed about adaptation?" is not a question a six-year-old can take hold of).
type Move = {
  key: string; practice: PracticeId; purpose: string; prompt: (t: string | null) => string | null
  handsOn?: boolean; mechanism?: boolean; followUps: FollowUp[]
}
const F = {
  idea: [
    { when: 'They share an idea', ask: 'What makes you think that?' },
    { when: 'They say they don’t know', ask: 'Shall we look closely first, or would you like me to tell you?' },
  ],
  notice: [
    { when: 'They describe something', ask: 'What else do you notice?' },
    { when: 'They notice a change', ask: 'What do you think caused that?' },
  ],
  alternatives: [{ when: 'They offer another idea', ask: 'How could we tell which idea fits better?' }],
  test: [
    { when: 'They suggest a way to check', ask: 'What do you think will happen?' },
    { when: 'The result surprises them', ask: 'What might explain the surprise?' },
  ],
  connect: [{ when: 'They name something similar', ask: 'What is the same about them?' }],
  beneath: [{ when: 'They describe a hidden process', ask: 'What could we look at to check that?' }],
  others: [{ when: 'They name someone', ask: 'How do you think they would feel about it?' }],
  design: [
    { when: 'They describe an idea', ask: 'What would you try first?' },
    { when: 'Their first try does not work', ask: 'What could you change and try again?' },
  ],
  fair: [{ when: 'They find a way', ask: 'How could we check that it is fair?' }],
} satisfies Record<string, FollowUp[]>
const M = {
  idea: (q: string): Move => ({ key: 'idea', practice: 'LTP-02', purpose: 'Invite your child’s own idea first', prompt: () => q, followUps: F.idea }),
  noticeTopic: { key: 'notice', practice: 'LTP-01', purpose: 'Look closely for clues', prompt: t => t ? `What have you noticed about ${t}?` : 'What could we watch closely to find clues?', followUps: F.notice } as Move,
  knowTopic: { key: 'know', practice: 'LTP-02', purpose: 'Start from what your child already knows', prompt: t => t ? `What do you already know about ${t}?` : null, followUps: F.idea } as Move,
  alternatives: { key: 'alternatives', practice: 'LTP-04', purpose: 'Consider other possibilities', prompt: () => 'What other reasons could there be?', followUps: F.alternatives } as Move,
  test: { key: 'test', practice: 'LTP-07', purpose: 'Find out through safe evidence', prompt: () => 'How could we safely check your idea?', handsOn: true, followUps: F.test } as Move,
  connect: { key: 'connect', practice: 'LTP-05', purpose: 'Connect to something familiar', prompt: () => 'Where else have you seen something like this?', followUps: F.connect } as Move,
  beneath: { key: 'beneath', practice: 'LTP-06', purpose: 'Look beneath the surface', prompt: () => 'What might be happening that we cannot see?', mechanism: true, followUps: F.beneath } as Move,
}
const composedMoves: Record<InquiryKind, readonly Move[]> = {
  why: [M.idea('What do you think the reason might be?'), M.noticeTopic, M.alternatives, M.test, M.connect, M.beneath, M.knowTopic],
  how: [M.idea('How do you think it happens?'), M.noticeTopic, M.beneath, M.test, M.connect, M.alternatives, M.knowTopic],
  compare: [
    { key: 'difference', practice: 'LTP-01', purpose: 'Notice the difference closely', prompt: () => 'What differences can you spot between the two?', followUps: F.notice },
    M.idea('What do you think causes the difference?'),
    M.noticeTopic,
    { key: 'test', practice: 'LTP-07', purpose: 'Find out through safe evidence', prompt: () => 'How could we safely check what causes the difference?', handsOn: true, followUps: F.test },
    M.connect, M.alternatives,
  ],
  classify: [
    M.idea('What do you think makes something belong to that group?'),
    { key: 'clues', practice: 'LTP-01', purpose: 'Look for the clues that decide', prompt: t => t ? `What clues do you notice about ${t}?` : 'Which clues would you look for first?', followUps: F.notice },
    { key: 'counter', practice: 'LTP-04', purpose: 'Test the idea with an example that does not fit', prompt: () => 'What might seem to fit the group but does not?', followUps: F.alternatives },
    { key: 'surprise', practice: 'LTP-03', purpose: 'Find what puzzles your child', prompt: () => 'What surprises you about it being in that group?', followUps: F.idea },
  ],
  inside: [
    M.idea('What do you imagine is inside?'),
    { key: 'find', practice: 'LTP-07', purpose: 'Think about how anyone could find out', prompt: () => 'How could anyone find out what is inside something too small to see?', followUps: F.idea },
    { key: 'parts', practice: 'LTP-05', purpose: 'Connect to things that have parts', prompt: () => 'What else is made of smaller parts?', followUps: F.connect },
  ],
  human: [
    { key: 'helps', practice: 'LTP-08', purpose: 'Think about the people involved', prompt: () => 'Who do you think it helps?', followUps: F.others },
    { key: 'without', practice: 'LTP-04', purpose: 'Imagine it the other way', prompt: () => 'What might happen if nobody did it?', followUps: F.alternatives },
    { key: 'ask', practice: 'LTP-03', purpose: 'Turn the wonder into a question for someone', prompt: () => 'What would you like to ask someone who does it?', followUps: F.idea },
    { key: 'near', practice: 'LTP-05', purpose: 'Connect to your own life', prompt: () => 'Where have you seen this near our home?', followUps: F.connect },
  ],
  design: [
    { key: 'problem', practice: 'LTP-11', purpose: 'Start from the problem', prompt: () => 'What problem should your invention solve first?', followUps: F.design },
    { key: 'where', practice: 'LTP-01', purpose: 'Notice the problem around you', prompt: () => 'Where do you see this problem around us?', followUps: F.notice },
    { key: 'make', practice: 'LTP-11', purpose: 'Imagine, make and refine', prompt: () => 'What could you sketch or build to try your idea?', handsOn: true, followUps: F.design },
    { key: 'works', practice: 'LTP-07', purpose: 'Decide how to judge it', prompt: () => 'How would you know if it works?', followUps: F.test },
    { key: 'affect', practice: 'LTP-08', purpose: 'Think about who else it touches', prompt: () => 'Who else might your invention affect?', followUps: F.others },
    { key: 'wrong', practice: 'LTP-04', purpose: 'Think ahead', prompt: () => 'What might go wrong with it?', followUps: F.design },
  ],
  problem: [
    { key: 'way', practice: 'LTP-04', purpose: 'Invite your child’s own way first', prompt: () => 'What is one way we could try?', followUps: F.fair },
    { key: 'check', practice: 'LTP-07', purpose: 'Check the result', prompt: () => 'How could we check that it works?', followUps: F.test },
    { key: 'another', practice: 'LTP-04', purpose: 'Look for more than one way', prompt: () => 'What other way could also work?', followUps: F.alternatives },
    { key: 'notice', practice: 'LTP-01', purpose: 'Notice what happens', prompt: () => 'What do you notice when you try it?', followUps: F.notice },
  ],
  open: [M.idea('What is your own idea about it?'), M.noticeTopic, M.connect, M.test],
}

const verbish = /\b(fly|flies|flying|together|is|are|make|makes|build|builds|work|works|go|goes|grow|grows|carry|carries|live|lives|survive|share|save|earlier|dark)\b/i
const proper = new Set(['Moon', 'Sun', 'Earth', 'Newton', 'India'])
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

// Question shapes that ask for recall or a yes/no rather than thinking. Authored questions with these
// shapes are kept but never lead; composed questions never take them.
const closed = /^(Do|Does|Did|Is|Are|Was|Were|Can|Could|Will|Would|Has|Have|Should)\b/
/** Problems a reviewer should see. Deterministic checks only; they do not prove a question is good. */
export function questionQualityIssues(prompt: string): string[] {
  const issues: string[] = []
  if (!/^[A-Z][^?!]*\?$/.test(prompt.trim())) issues.push('not a single question')
  if (closed.test(prompt.trim())) issues.push('yes/no question')
  if (prompt.split(/\s+/).length > 16) issues.push('long')
  if (/\b(and|or) (why|what|how|when|where|who|which)\b/i.test(prompt)) issues.push('two questions in one')
  if (/\b(isn['’]t it|don['’]t you|right\?|obviously|correct answer|the answer)\b/i.test(prompt)) issues.push('leading')
  if (/\bwhat would you most like to find out\b/i.test(prompt)) issues.push('replaces the child’s own question')
  return issues
}

export function composeQuestionCollection(words: string, concepts: readonly CollectionConcept[], mode: ContentMode, limit = 7): QuestionCollection {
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
  const kind = inquiryKind(words)
  const hazard = hazardTopicOnly(words)
  const seen = new Set<string>()
  const fresh = (p: string) => { const k = p.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true }
  const handsOnWords = /\b(try|test|experiment|touch|mix|heat|light|measure|squeeze|build|cut)\b/i

  // 1. Authored questions. The inquiry's own content words decide which lead: a question tagged with a
  //    focus the inquiry mentions ('rain'), or, without tags, sharing a content word with it.
  const inquiryStems = new Set([...contentStems(words), ...contentStems(mention.match.term)])
  const focusStems = new Set(contentStems(words))
  const same = (a: string) => contentStems(a).join(' ') === contentStems(mention.match.term).join(' ')
  const byLabel = !(concept.aliases ?? []).some(same) && !(concept.verbs ?? []).some(same)
  const tagged = concept.authored.some(a => a.focus?.length)
  const flagged = concept.authored.some(a => a.handsOn !== undefined)
  type Ranked = { item: CollectionItem; rank: number; start: boolean; closed: boolean }
  const authored: Ranked[] = []
  for (const a of concept.authored) {
    const text = a.text.trim()
    // Sets that mark their hands-on questions are trusted; unmarked ones fall back to a word screen.
    if (hazard && (flagged ? a.handsOn : handsOnWords.test(text))) continue
    if (!/^[A-Z][^?!]*\?$/.test(text) || !fresh(text)) continue
    const focusHit = a.focus?.some(f => contentStems(f).some(s => focusStems.has(s))) ?? false
    // Tagged sets: questions for another focus of this inquiry follow. Untagged: a label match means the
    // questions are about exactly this; an everyday alias must earn relevance by a shared content word.
    const onTopic = tagged ? (focusHit || !a.focus?.length) : (byLabel || contentStems(text).some(s => inquiryStems.has(s)))
    authored.push({
      rank: !onTopic ? 3 : tagged && !focusHit ? 1 : 0,
      start: Boolean(a.start && onTopic && (!tagged || focusHit || !a.focus?.length)),
      closed: closed.test(text),
      item: { prompt: text, purpose: onTopic ? (a.purpose || 'Explore the idea') : 'A related idea from this topic', practice: a.practice ?? 'LTP-03', origin: 'authored', status: concept.status, source: concept.source,
        followUps: [...(a.followUps ?? [])], ...(a.before ? { before: a.before } : {}) },
    })
  }
  const lead = authored.filter(a => a.rank === 0)
  const covered = new Set(lead.map(a => a.item.practice))

  // 2. Composed questions for the kind of thinking the inquiry asks for. A practice the authored lead
  //    questions already cover is not repeated; mechanism questions need something to look at first.
  // A verb the family used ('spell') is not a topic to ask about.
  const topic = (concept.verbs ?? []).some(same) ? null : inquiryTopic(words, mention.match.term)
  const showFirst = concept.representation ?? (concept.answer || concept.understanding ? 'Share the short explanation or a picture first, if your child wants it.' : undefined)
  const composed: CollectionItem[] = []
  // Relationship and self-inquiry encounters show only their own invitation (composedPrompts: false).
  for (const move of concept.composedPrompts === false ? [] : composedMoves[kind]) {
    if (hazard && move.handsOn) continue
    // Composed prompts are scaffolding: a concept with its own lead questions does not need them.
    if (lead.length >= 4) break
    if (covered.has(move.practice) && lead.length >= 2) continue
    if (move.mechanism && !showFirst) continue
    const prompt = move.prompt(topic)
    if (!prompt || !fresh(prompt)) continue
    if (!validateFacilitationQuestion({ prompt, anchor: 'puzzle', reason: move.purpose })) continue
    composed.push({ prompt, purpose: move.purpose, practice: move.practice, origin: 'composed', status: concept.status, source: concept.source,
      followUps: [...move.followUps], ...(move.mechanism && showFirst ? { before: showFirst } : {}) })
  }

  // 3. Order: authored lead (start first, closed questions last), composed, authored for another focus, off-topic.
  const leadItems = [...lead].sort((a, b) => Number(b.start) - Number(a.start) || Number(a.closed) - Number(b.closed)).map(a => a.item)
  const items = [...leadItems, ...composed, ...authored.filter(a => a.rank === 1).map(a => a.item), ...authored.filter(a => a.rank === 3).map(a => a.item)]
  const questions = items.slice(0, limit)
  // Reviewed or authored content outranks scaffolding: keep at least one authored question in view.
  const firstAuthored = items.find(i => i.origin === 'authored')
  if (firstAuthored && !questions.includes(firstAuthored) && questions.length === limit) questions[limit - 1] = firstAuthored
  if (!questions.length) return { status: 'gap', mode, message: `We found ${concept.label ?? mention.match.term}, but there are no questions for it yet.` }
  if (questions.length) questions[0] = { ...questions[0], start: true }
  return {
    status: 'collection', mode, kind,
    concept: { conceptId: concept.conceptId, label: concept.label ?? mention.match.term, matchedTerm: mention.match.term, status: concept.status, source: concept.source },
    questions,
    parent: {
      answer: concept.answer ?? concept.understanding,
      showFirst: concept.representation,
      understanding: concept.understanding,
      commonIdea: concept.misconception,
      tryTogether: hazard ? undefined : concept.tryTogether,
      vocabulary: concept.vocabulary,
      conversationExample: concept.conversationExample,
      safetyNote: [hazard ? 'Explore this through talk, books and pictures only. Keep hands-on trials away from the hazard itself.' : '', concept.safety ?? ''].filter(Boolean).join(' ') || undefined,
      howToUse: howToUse,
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
