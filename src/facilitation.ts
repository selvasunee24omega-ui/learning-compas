import type { PracticeId } from './thinking-practices.js'
// Authored moves for the existing encounter composer. The rubric evaluates prompts, never children.
type Anchor = 'comparison' | 'idea' | 'observation' | 'prediction' | 'changed idea' | 'puzzle' | 'unexpected reply' | 'remembered experience'
type Question = {
  prompt:string
  anchor:Anchor
  reason:string
  practice?:PracticeId
}
export const questionRubric = {
  contextual:'Uses a detail or kind of thinking the child actually brought to the encounter.',
  nonLeading:'Leaves more than one honest answer open, including disagreement.',
  oneDemand:'Asks one thing and avoids hidden sub-questions.',
  accessible:'Uses concrete, familiar language for the current age and readiness.',
  evidenceAware:'Asks for evidence or a possibility the child can reasonably access.',
  emotionallyAppropriate:'Respects silence, uncertainty, and a wish to stop.',
  acceptsUnexpected:'Leaves space for a different idea or a different question.',
} as const

export const facilitationQuestions = {
  compare:{prompt:'What changed between the two evenings?',anchor:'comparison',reason:'Start with the comparison your child already made.',practice:'LTP-01'},
  clarify:{prompt:'What did you mean by that?',anchor:'unexpected reply',reason:'Listen to the new idea before deciding whether to follow it.',practice:'LTP-02'},
  activate:{prompt:'What do you remember noticing the other time?',anchor:'remembered experience',reason:'Draw on a specific experience the child named.',practice:'LTP-05'},
  evidence:{prompt:'What makes you think that might be happening?',anchor:'idea',reason:'Separate the idea from what was observed.',practice:'LTP-02'},
  connect:{prompt:'What does what you noticed remind you of?',anchor:'observation',reason:'Invite a connection to a familiar experience.',practice:'LTP-05'},
  alternatives:{prompt:'What else might explain what you saw?',anchor:'observation',reason:'Consider another possibility when the child has already offered one.',practice:'LTP-04'},
  consequence:{prompt:'What would you expect to notice next time?',anchor:'prediction',reason:'Use the child’s own prediction to anticipate something observable.',practice:'LTP-07'},
  refine:{prompt:'Which part are you still wondering about?',anchor:'puzzle',reason:'Make space for a question in the child’s own words.',practice:'LTP-03'},
  explore:{prompt:'What could help you find out?',anchor:'puzzle',reason:'Follow the question the child chose.',practice:'LTP-03'},
  reflect:{prompt:'What changed your mind?',anchor:'changed idea',reason:'Invite reflection on a change the child reported.',practice:'LTP-09'},
} as const satisfies Record<string,Question>

export function validateFacilitationQuestion(question:Question) {
  const {prompt,anchor,reason} = question
  return Boolean(anchor && reason.trim() && prompt === prompt.trim() &&
    /^[A-Z][^?!]*\?$/.test(prompt) && prompt.split(/\s+/).length <= 14 &&
    !/\b(?:and then|and (?:why|what|how|when|where|who)|isn['’]t it|don['’]t you|shouldn['’]t|obviously|correct answer)\b/i.test(prompt))
}

type Move = keyof typeof facilitationQuestions
export type Facilitation = {kind:'observe'|'explain'|'pause'} | {kind:'question'; move:Move}
const pause = /(?:^\s*stop\b|\b(?:want to stop|can we stop|let['’]s stop|no more|leave it|too tired|i(?:['’]m| am) tired|don['’]t want(?: to)? (?:talk|answer|keep going)|can we (?:take a break|do something else))\b)/i
const explain = /\b(?:(?:can|could|would) you (?:just )?(?:tell|explain|show) (?:me|us)|(?:please|just) (?:tell|explain)|tell me (?:why|how|what|the answer)|want (?:to know the answer|you to explain|the answer))\b/i
const unavailable = /\b(?:don['’]t know|no idea|never (?:heard|learned|seen)|can['’]t remember|have no idea|not sure)\b/i
const frame = /\b(?:i think|maybe|perhaps|must be|i guess|because|i wonder if|she thinks|he thinks)\b/i
const observation = /\b(?:i|we) (?:saw|noticed|watched|heard|could see|couldn['’]t see|remember|looked)\b/i

export function selectFacilitation({ response, narrative, eveningSky, used, refine, childQuestion }: {
  response:string; narrative:string; eveningSky:boolean; used:ReadonlySet<string>; refine:boolean; childQuestion?:string
}): Facilitation {
  const reply = response.trim()
  if (pause.test(reply)) return {kind:'pause'}
  if (explain.test(reply)) return {kind:'explain'}
  if (unavailable.test(reply)) return {kind:'observe'}

  // Check the newest reply first. Earlier evidence cannot make an unrelated reply relevant.
  const skyEvidence = eveningSky && /\b(?:sun|winter|summer|sky|clouds?|light|dark(?:er)?|couldn['’]t see)\b/i.test(reply || narrative)
  const relevantObservation = observation.test(reply) && (skyEvidence || !eveningSky)
  let move:Move | undefined
  if (refine) move = 'refine'
  else if (!reply && childQuestion?.trim()) move = 'explore'
  else if (/\b(?:changed my mind|used to think|now i think)\b/i.test(reply)) move = 'reflect'
  else if (/\b(?:next time|tomorrow)\b/i.test(reply) && (frame.test(reply) || relevantObservation)) move = 'consequence'
  else if (/\b(?:remember|last time)\b/i.test(reply) && relevantObservation) move = 'activate'
  else if (frame.test(reply) && (skyEvidence || relevantObservation)) {
    move = relevantObservation && used.has('think-evidence') ? 'alternatives' : 'evidence'
  } else if (relevantObservation) move = 'connect'
  else if (reply.split(/\s+/).length >= 3) move = 'clarify'
  else if (!reply && ![...used].some(id => id.startsWith('think-')) && skyEvidence && /\b(?:winter|cold)\b/i.test(narrative)) move = 'evidence'
  else if (!reply && ![...used].some(id => id.startsWith('think-')) && skyEvidence) move = 'compare'

  if (!move || used.has('think-' + move) || !validateFacilitationQuestion(facilitationQuestions[move])) {
    return {kind:'observe'}
  }
  return {kind:'question',move}
}
