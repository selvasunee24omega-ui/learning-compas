// Think Together (founder go-ahead, 14 Dec 2026): after the starting question, the parent tells the engine
// what the child said, in their own words, and the engine offers one next move. The aim is to make the
// child's thinking visible to the child and the parent: their ideas, what they noticed, how an idea changed,
// and how they might find out for themselves.
//
// Rules carried from the pedagogy: one move at a time; never repeat a move; the child's request for the
// answer is honoured at once; a wish to stop ends the conversation; "I don't know" is met with looking
// together or an offer to tell, never pressure; a new question from the child is a new wonder to follow.
// Only the parent's paraphrase is used: no recording, no child voice. Replies are kept as written and
// never interpreted or scored.
import type { PracticeId } from '../thinking-practices.js'
import { decide } from '../inquiry.js'
import { composeQuestionCollection, type CollectionConcept, type CollectionItem, type ContentMode, type QuestionCollection } from './questionCollection.js'

export type ReplyKind = 'unsafe' | 'stop' | 'answer' | 'dont-know' | 'question' | 'changed' | 'plan' | 'observation' | 'idea' | 'yes-no' | 'unclear'
type Thread = Extract<QuestionCollection, { status: 'collection' | 'open' }>
export type Turn = { asked: string; move: string; practice?: PracticeId; reply?: string; read?: ReplyKind }
export type ThinkState = { words: string; mode: ContentMode; thread: Thread; turns: Turn[]; ended: boolean }
export type Next =
  | { kind: 'ask'; prompt: string; why: string; practice?: PracticeId }
  | { kind: 'answer'; answer?: string; note?: string; then: string }
  | { kind: 'pause'; message: string }
  | { kind: 'safety'; message: string }
  | { kind: 'new-wonder'; question: string; start?: string; message: string }
  | { kind: 'rest'; message: string; tryTogether?: string }
export type ThinkingTrace = { ideas: string[]; noticed: string[]; questions: string[]; changed?: string }

const pause = /(?:^\s*stop\b|\b(?:want(?:s)? to stop|wants? to play|can we stop|let['’]s stop|no more|leave it|too tired|(?:is|i['’]m|i am|she['’]s|he['’]s|she is|he is) (?:tired|bored|sleepy|done)|not interested|doesn['’]t want|don['’]t want(?: to)?|lost interest|walked away|ran off|enough)\b)/i
const explain = /\b(?:(?:can|could|would) you (?:just )?(?:tell|explain|show)|(?:please|just) (?:tell|explain)|tell (?:me|her|him) (?:why|how|what|the answer)|wants? (?:to know )?the answer|what['’]s the answer|asked for the answer|asks? me to tell|want you to explain)\b/i
const dontKnow = /\b(?:don['’]t know|doesn['’]t know|no idea|not sure|dunno|can['’]t remember|never (?:heard|seen|learned)|shrug\w*|(?:was|is|stayed|kept) (?:quiet|silent)|no answer|didn['’]t say)\b/i
const changed = /\b(?:changed (?:my|her|his) mind|now (?:i|she|he) thinks?|used to think|actually|no wait|instead|not anymore|i was wrong|she was wrong|he was wrong)\b/i
const observation = /\b(?:(?:i|we|she|he|they) (?:saw|see|sees|noticed|notice|notices|watched|heard|hears|felt|feels|smelled|found|spotted)|looks? like|there (?:is|are|was|were)|it (?:is|was) (?:red|green|blue|yellow|white|black|brown|round|soft|hard|wet|dry|hot|cold|big|small|shiny|bumpy|smooth)|they (?:are|were) (?:closed|open|folded|moving|flying))\b/i
const idea = /\b(?:i think|she thinks|he thinks|maybe|because|probably|must be|might be|i guess|so that|to (?:keep|stay|help|make|protect|hide)|it['’]?s like|like a|i bet|perhaps|that['’]?s why)\b/i
const plan = /\b(?:we (?:could|can|should)|let['’]?s|(?:she|he|i) (?:wants?|would like) to (?:try|look|watch|test|check|see)|try (?:it|to)|we'll (?:try|look|watch))\b/i
const yesNo = /^\s*(?:yes|no|yeah|yep|nope|maybe|nah|sure|i do|i don['’]t)\b[\s.!]*$/i
const questionStart = /^\s*(?:why|how|what|where|when|who|which|can|could|do|does|did|is|are|will|would)\b/i

/** What kind of reply the parent reported. Deterministic; it reads words, not the child. */
export function readReply(reply: string): ReplyKind {
  const r = reply.trim()
  if (!r) return 'dont-know'
  if (decide({ text: r, ageBand: '6-9', readiness: 'concrete', hazard: 'unknown' }).invitation.id === 'safety') return 'unsafe'
  if (pause.test(r)) return 'stop'
  if (explain.test(r)) return 'answer'
  if (dontKnow.test(r)) return 'dont-know'
  if ((/\?\s*$/.test(r) || questionStart.test(r)) && r.split(/\s+/).length >= 3) return 'question'
  if (yesNo.test(r)) return 'yes-no'
  if (changed.test(r)) return 'changed'
  if (plan.test(r)) return 'plan'
  if (observation.test(r)) return 'observation'
  if (idea.test(r) || r.split(/\s+/).length >= 4) return 'idea'
  return 'unclear'
}

/** Begins a conversation from the collection's starting question. Null when there is nothing to think with. */
export function startThinking(words: string, concepts: readonly CollectionConcept[], mode: ContentMode): { state: ThinkState } | { result: QuestionCollection } {
  const c = composeQuestionCollection(words, concepts, mode)
  if (c.status !== 'collection' && c.status !== 'open') return { result: c }
  const first = c.questions.find(q => q.start) ?? c.questions[0]
  return { state: { words, mode, thread: c, ended: false, turns: [{ asked: first.prompt, move: 'start', practice: first.practice }] } }
}

const generic = {
  evidence: { prompt: 'What makes you think that?', practice: 'LTP-02' as PracticeId, why: 'Your child shared an idea. Asking for their reasons lets them see their own thinking.' },
  predict: { prompt: 'If your idea is right, what would we see?', practice: 'LTP-07' as PracticeId, why: 'Turning an idea into something we could see is how anyone starts to check it.' },
  test: { prompt: 'How could we check your idea?', practice: 'LTP-07' as PracticeId, why: 'Let your child plan how to find out for themselves.' },
  alternatives: { prompt: 'What else could explain it?', practice: 'LTP-04' as PracticeId, why: 'A second possibility keeps the question open and the thinking flexible.' },
  more: { prompt: 'What else do you notice?', practice: 'LTP-01' as PracticeId, why: 'Your child noticed something. Staying with looking often brings the next clue.' },
  cause: { prompt: 'What do you think caused that?', practice: 'LTP-06' as PracticeId, why: 'From what they noticed to what might be behind it.' },
  connect: { prompt: 'What does it remind you of?', practice: 'LTP-05' as PracticeId, why: 'Linking to something familiar helps an idea grow.' },
  reflect: { prompt: 'What made you change your idea?', practice: 'LTP-09' as PracticeId, why: 'Your child changed their mind. Noticing why is thinking about thinking.' },
  best: { prompt: 'Which idea do you think fits best now?', practice: 'LTP-09' as PracticeId, why: 'Let your child weigh their own ideas.' },
  why: { prompt: 'What makes you say that?', practice: 'LTP-02' as PracticeId, why: 'A yes or no is a start; the reason is where the thinking is.' },
  clarify: { prompt: 'What do you mean?', practice: 'LTP-02' as PracticeId, why: 'Listen to the idea before deciding where to go.' },
  tell: { prompt: 'What else can you tell me about it?', practice: 'LTP-02' as PracticeId, why: 'Give room to say more.' },
  willSee: { prompt: 'What do you think we will find?', practice: 'LTP-07' as PracticeId, why: 'Your child has a plan to find out. A guess first makes the result mean more.' },
  look: { prompt: 'Shall we look closely together, or would you like me to tell you?', practice: 'LTP-01' as PracticeId, why: 'Not knowing is a fine place to start. Offer looking together, or the answer.' },
}
type Key = keyof typeof generic
const plans: Record<'idea' | 'plan' | 'observation' | 'changed' | 'yes-no' | 'unclear' | 'dont-know', readonly (Key | `from:${PracticeId}`)[]> = {
  'idea': ['evidence', 'predict', 'from:LTP-07', 'test', 'alternatives', 'from:LTP-05', 'connect'],
  'plan': ['willSee'],
  'observation': ['more', 'cause', 'from:LTP-05', 'connect', 'from:LTP-07', 'test'],
  'changed': ['reflect', 'best', 'from:LTP-07', 'test'],
  'yes-no': ['why', 'tell', 'from:LTP-01'],
  'unclear': ['clarify', 'tell'],
  'dont-know': ['from:LTP-01', 'look'],
}
const MAX_ASKS = 7

/** The thinking the child has shown so far, in the parent's words. Nothing is inferred. */
export function thinkingTrace(state: ThinkState): ThinkingTrace {
  const answered = state.turns.filter(t => t.reply?.trim())
  const ideas = answered.filter(t => t.read === 'idea' || t.read === 'changed' || t.read === 'plan').map(t => t.reply!.trim())
  const trace: ThinkingTrace = {
    ideas,
    noticed: answered.filter(t => t.read === 'observation').map(t => t.reply!.trim()),
    questions: answered.filter(t => t.read === 'question').map(t => t.reply!.trim()),
  }
  if (ideas.length >= 2) trace.changed = `First idea: “${ideas[0]}”. Latest: “${ideas[ideas.length - 1]}”.`
  return trace
}

/** Records the child's reply to the last question and chooses one next move. */
export function nextMove(state: ThinkState, reply: string, concepts: readonly CollectionConcept[] = []): { state: ThinkState; next: Next } {
  if (state.ended) return { state, next: { kind: 'pause', message: 'This conversation has ended. Start again whenever your child wants.' } }
  const read = readReply(reply)
  const turns = state.turns.map((t, i) => i === state.turns.length - 1 ? { ...t, reply: reply.trim(), read } : t)
  let s: ThinkState = { ...state, turns }
  const end = (next: Next) => ({ state: { ...s, ended: true }, next })
  const ask = (move: string, prompt: string, why: string, practice?: PracticeId) => ({ state: { ...s, turns: [...s.turns, { asked: prompt, move, practice }] }, next: { kind: 'ask' as const, prompt, why, practice } })
  const parent = s.thread.parent as { answer?: string; note?: string; tryTogether?: string }

  if (read === 'unsafe') return end({ kind: 'safety', message: 'Pause the conversation and keep your child safe first. Talk about this together, away from the hazard. Come back to the wondering later if your child wants.' })
  if (read === 'stop') return end({ kind: 'pause', message: 'Stop here. Your child’s thinking so far is kept below. Come back to it another day if they want.' })
  if (read === 'answer') {
    s = { ...s, turns: [...s.turns, { asked: 'Share the answer', move: 'answer' }] }
    return { state: s, next: { kind: 'answer', answer: parent.answer, note: parent.answer ? undefined : (parent.note ?? 'There is no checked answer for this yet. Look it up together and compare it with your child’s ideas.'),
      then: 'After you share it, ask: “What do you make of that?”' } }
  }
  if (read === 'question') {
    // 'Why is it orange then?' leans on the conversation; words like it/that are not repeated out of context.
    const leans = /\b(it|its|that|this|they|them|then)\b/i.test(reply)
    const c = concepts.length && !leans ? composeQuestionCollection(reply, concepts, s.mode) : undefined
    const start = (c && (c.status === 'collection' || c.status === 'open') ? (c.questions.find(q => q.start) ?? c.questions[0])?.prompt : undefined) ?? 'What is your own idea about that?'
    s = { ...s, turns: [...s.turns, { asked: 'A new wonder', move: 'new-wonder' }] }
    return { state: s, next: { kind: 'new-wonder', question: reply.trim(), start,
      message: 'Your child asked a new question. That is their thinking moving. Follow it now, or keep it for later and return to the first wonder.' } }
  }

  const asks = s.turns.filter(t => t.move !== 'answer' && t.move !== 'new-wonder').length
  if (asks >= MAX_ASKS) return end({ kind: 'rest', message: 'This could be a good place to pause, or to try finding out together.', tryTogether: parent.tryTogether })
  const used = new Set(s.turns.map(t => t.move))
  const usedPrompts = new Set(s.turns.map(t => t.asked.toLowerCase()))
  const fromCollection = (practice: PracticeId): CollectionItem | undefined =>
    s.thread.questions.find(q => q.practice === practice && !usedPrompts.has(q.prompt.toLowerCase()))
  for (const step of plans[read]) {
    if (step.startsWith('from:')) {
      const q = fromCollection(step.slice(5) as PracticeId)
      if (q && !used.has(step)) return ask(step, q.prompt, read === 'dont-know' ? 'Not knowing is fine. Looking closely together often brings a first idea.' : q.purpose, q.practice)
      continue
    }
    const g = generic[step as Key]
    if (!used.has(step) && !usedPrompts.has(g.prompt.toLowerCase())) return ask(step, g.prompt, g.why, g.practice)
  }
  if (read === 'plan') return end({ kind: 'rest', message: 'Your child has a plan. Try it together, then talk about what you found.', tryTogether: parent.tryTogether })
  if (read === 'dont-know') {
    s = { ...s, turns: [...s.turns, { asked: 'Share the answer', move: 'answer' }] }
    return { state: s, next: { kind: 'answer', answer: parent.answer, note: parent.answer ? undefined : parent.note, then: 'After you share it, ask: “What do you make of that?”' } }
  }
  return end({ kind: 'rest', message: 'Your child has thought a lot about this. A good place to pause, or to try finding out together.', tryTogether: parent.tryTogether })
}
