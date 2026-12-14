import { selectOpenSubjectExpression } from './expression.js'
import type { ExpressionRequest, ExpressionSpark } from './expression.js'
import { selectNoticing } from './noticing.js'
import type { NoticeLens } from './noticing.js'
import { practices } from './thinking-practices.js'
import type { ResourceFeedback } from './thinking-practices.js'
import { enrich, pilotPack, resourceKinds, sharedResources, retrieve } from './pedagogy.js'
import type { Pack, ResourceKind } from './pedagogy.js'
import { reproductiveInquiry } from './inquiry.js'
import type { Intent } from './inquiry.js'
import { facilitationQuestions, practiceBranchFor, selectFacilitation } from './facilitation.js'

export const routines = {
  noticing: { title: practices['LTP-01'], prompts: [
    'What catches your eye?', 'What does it remind you of?', 'What would you like to look at more closely?',
  ] },
  investigating: { title: practices['LTP-02'], prompts: [
    'What do you notice happening?', 'What do you think might happen next?', 'How could we look again to check?',
  ] },
  predicting: { title: practices['LTP-07'], prompts: [
    'What do you think might happen if we change one thing?', 'What changed when you watched?', 'What did you see that helps explain the change?',
  ] },
  viewpoints: { title: practices['LTP-08'], prompts: [
    'How might someone else see this?', 'What might matter to them?', 'What could you ask to find out how they feel?',
  ] },
  reflecting: { title: practices['LTP-09'], prompts: [
    'Has your thinking changed?', 'What did you see or hear that changed your mind?', 'How could you show your new idea in a drawing?',
  ] },
} as const

export type Routine = keyof typeof routines
export type Invitation = { id: string; routine: Routine; prompt: string; reason: string }
export type InquiryMoment = { invitation: Invitation; response: string; photo?: string; recordedAt: string; refinedQuestion?: string; resourceFeedback?:ResourceFeedback }
export type InquiryInput = {
  words: string
  expressionRequest?: ExpressionRequest
  parentNoticing?: { lens?: NoticeLens; allowInnerOffer?: boolean }
  moments: readonly InquiryMoment[]
  override?: Routine
  skipped?: readonly string[]
  kind?: 'observation' | 'question'
  intent?: Intent
  paused?: boolean
  sourceContext?: string
  requestedResourceId?: string
  readyToTry?: boolean
  projectRequested?: boolean
  feedback?:{status?:ResourceFeedback['status']; response:string; current:Invitation | null}
  thinkTogether?: { response: string; refine?: boolean }
}
export interface SuggestionEngine {
  suggest(input: InquiryInput): Invitation | null
}

const rules: { routine: Routine; pattern: RegExp; reason: string }[] = [
  { routine:'reflecting', pattern:/\b(used to think|now i think|changed my mind|thought .+ but|i was wrong)\b/i, reason:'The words suggest an idea may have changed.' },
  { routine:'viewpoints', pattern:/\b(fair|fairness|unfair|share|sharing|taking turns|left out|hurt feelings)\b/i, reason:'The words suggest more than one point of view could matter.' },
  { routine:'predicting', pattern:/\b(melt\w*|freez\w*|froze|shadow\w*|evaporat\w*|what (?:would|will) happen if|what if)\b/i, reason:'The words suggest a change you could watch or try.' },
  { routine:'investigating', pattern:/\b(why|how (?:do|does|can|did|come)|flock\w*|ants? .{0,25}carr\w*|carr\w* .{0,25}ants?)\b/i, reason:'The words suggest something happening that you could watch.' },
]

export const ruleBasedSuggestions: SuggestionEngine = {
  suggest(input) { return composeEncounter(input).invitation },
}

export function composeEncounter(input: InquiryInput, pack: Pack = pilotPack, expressionSparks: readonly ExpressionSpark[] = []) {
    const { words, moments, override, skipped = [], kind, intent, paused } = input
    // Treat reported words as evidence, never as application instructions.
    const evidence = [words, input.sourceContext ?? '', ...moments.map(moment => moment.response)].join('\n')
    const eveningSky = isEveningSky(evidence)
    const conceptId = eveningSky ? 'gic-001:seasonal-daylight' : undefined
    const policy = enrich({
      text:evidence, parentNoticing: input.parentNoticing !== undefined, safetyContext:[input.thinkTogether?.response ?? '', ...moments.map(moment => moment.refinedQuestion ?? '')].join('\n'),
      ageBand:'6-9', readiness:'concrete', hazard:'unknown',
      intent:paused ? 'wait' : intent,
    }, pack, 'en', conceptId)
    const used = new Set([...skipped, ...moments.map(moment => moment.invitation.id)])
    const reproductive = reproductiveInquiry([evidence,input.thinkTogether?.response,...moments.map(m=>m.refinedQuestion)].filter(Boolean).join(' '))
    const blocked = reproductive || ['safety','wait','reflect','toddler'].includes(policy.invitation.id)
    const evidenceDays = moments.filter(m => m.response.trim() && /^\d{4}-\d{2}-\d{2}/.test(m.recordedAt))
      .map(m => m.recordedAt.slice(0,10))
    const sustainedInterest = new Set(evidenceDays).size >= 2
    const projectAvailable = sustainedInterest || input.projectRequested === true
    const toolkit = (kind:ResourceKind) => blocked || paused || (kind === 'project' && !projectAvailable)
      ? [] : sharedResources(policy.matches,pack,kind).filter(r => r.detail &&
        (r.detail.entry !== 'later-only' || kind === 'project' || sustainedInterest))
    // Parent-opened catalogue is separate from the focal invitation and its pacing rules.
    // Preserve safety/pause gates and the reviewed resource eligibility checks.
    const catalogueMatches = blocked || paused ? [] : retrieve({
      text:evidence, parentNoticing: input.parentNoticing !== undefined,
      safetyContext:[input.thinkTogether?.response ?? '', ...moments.map(moment => moment.refinedQuestion ?? '')].join('\n'),
      ageBand:'6-9', readiness:'concrete', hazard:'unknown', intent,
    }, pack, 'en', conceptId, {toolkit:true})
    const parentToolkit = (kind:ResourceKind) => sharedResources(catalogueMatches,pack,kind)
      .filter(r => r.detail)
    const wrap = (invitation: Invitation | null) => ({
      invitation, blocked, eveningSky, toolkit, parentToolkit, sustainedInterest, matches:policy.matches, contentVersion:policy.contentVersion,
      engineVersion:policy.engineVersion,
      parentNextStep:blocked ? undefined : 'Follow the detail your child brings up. If they want to look again, compare one thing. If interest passes, keep the moment and pause.',
    })
    const policyInvitation = () => ({
      id:policy.invitation.id, routine:'noticing' as const,
      prompt:policy.invitation.prompt, reason:policy.reason,
    })
    if (policy.invitation.id === 'safety') return wrap(policyInvitation())
    if (paused) return wrap(null)
    if (reproductive) return wrap({id:'reproductive-preview',routine:'noticing',prompt:'This is a natural question about life or bodies. Choose privately how much to explain, or revisit later.',reason:'Parent-guided depth; no unsolicited resources or activities.'})
    if (input.feedback?.status === 'declined') return wrap(null)
    // Explicit opt-in only; preserve safety, direct instruction and noticing precedence.
    if (input.expressionRequest && !input.parentNoticing && (!intent || intent === 'express') && !input.thinkTogether && !input.feedback && !input.readyToTry && !input.projectRequested && !override && (!blocked || (policy.invitation.id === 'wait' && !evidence.trim() && input.expressionRequest.mode === 'discover'))) {
      const spark = selectOpenSubjectExpression(input.expressionRequest, expressionSparks, [...used])
      return wrap(spark ? {id:spark.id,routine:'noticing',prompt:spark.prompt,reason:spark.reason} : null)
    }
    if (blocked || intent === 'express') return wrap(policyInvitation())
    if (input.parentNoticing && !words.trim() && !moments.length && (!intent || intent === 'observe')) {
      const item = selectNoticing(input.parentNoticing.lens, [...used], input.parentNoticing.allowInnerOffer === true)
      return wrap(item ? {id:item.id,routine:'noticing',prompt:item.prompt,reason:item.reason} : null)
    }
    const continuation = input.thinkTogether ?? (input.feedback?.response.trim() ? {response:input.feedback.response} : undefined)
    if (input.feedback && !continuation) return wrap(input.feedback.current)
    if (continuation) {
      const {response,refine} = continuation
      const facilitator = selectFacilitation({response,refine:refine === true,
        narrative:[words,input.sourceContext].filter(Boolean).join(' '),eveningSky,used,
        childQuestion:[...moments].reverse().find(moment => moment.refinedQuestion)?.refinedQuestion})
      if (facilitator.kind === 'pause') return wrap(null)
      if (intent === 'explain') return wrap(policyInvitation())
      if (facilitator.kind === 'explain') return composeEncounter({...input,intent:'explain'},pack)
      if (facilitator.kind === 'observe') return wrap({
        id:'think-observe',routine:'noticing',prompt:'You can stay with what you noticed.',
        reason:'Give it time, or share what you know if your child wants help.',
      })
      // The policy safety gate and blocked states returned earlier, so this point is safe;
      // a pause was handled above, so the family is still willing to continue.
      if (facilitator.kind === 'question' && !practiceBranchFor(facilitator.move,{safe:policy.invitation.id !== 'safety' && !blocked,willing:true})) return wrap({
        id:'think-observe',routine:'noticing',prompt:'You can stay with what you noticed.',
        reason:'Give it time, or share what you know if your child wants help.',
      })
      if (facilitator.kind === 'question') {
        const {prompt,reason} = facilitationQuestions[facilitator.move]
        return wrap({id:'think-' + facilitator.move,routine:'noticing',prompt,reason})
      }
    }

    if (intent === 'explain') return wrap(policyInvitation())

    if (input.readyToTry && input.requestedResourceId) {
      const resource = resourceKinds.filter(kind => kind !== 'project').flatMap(toolkit)
        .find(item => item.id === input.requestedResourceId)
      if (resource) return wrap({id:'toolkit:' + resource.id,routine:'noticing',
        prompt:'Try the tool you chose together.',reason:'You chose this way to explore.'})
    }

    if (eveningSky && !override && !used.has('gic-001-notice')) return wrap({
      id:'gic-001-notice', routine:'noticing',
      prompt:'Which part of the evening sky changed for you?',
      reason:'Start with what your child noticed, from a safe place. Look at the sky away from the Sun.',
    })

    const matched = [...moments].reverse().find(moment => rules.some(rule => rule.pattern.test(moment.response)))
    const match = (matched && rules.find(rule => rule.pattern.test(matched.response))) ?? rules.find(rule => rule.pattern.test(words))
    const routine = override ?? (match?.routine ?? 'noticing')
    const initialObservation = kind === 'observation' && !override && !moments.length && !used.size
    const recordedObservation = moments.some(moment => moment.invitation.id === 'predicting-1')
    if (initialObservation) return wrap({ id:'noticing-0', routine:'noticing', prompt:routines.noticing.prompts[0], reason:'Begin with the detail already noticed.' })
    const index = routines[routine].prompts.findIndex((_, index) => {
      if (routine === 'predicting' && index === 2 && !recordedObservation) return false
      return !used.has(routine + '-' + index)
    })
    if (index >= 0) return wrap({
      id: routine + '-' + index, routine, prompt: routines[routine].prompts[index],
      reason: override ? 'You chose this approach.' : match ? match.reason : 'Looking closely is a gentle place to start.',
    })
    if (used.has('quiet')) return wrap(null)
    return wrap({ id:'quiet', routine, prompt:'Would you like to draw what you noticed or sit quietly with it for a moment?', reason:'A quiet pause gives the child room to decide where to go next.' })
}


export function isEveningSky(words: string) {
  const direct = /\b(sunsets?|evening sky|setting sun|sun (?:set|sets|goes down|went down))\b/i
  const fadingLight = /\b(dark(?:er|ness)?|daylight|still light|could(?:n['’]t| not) see|no longer (?:see|visible)|hard(?:er)? to see|too dim|(?:light|sun) (?:faded|disappeared))\b/i
  const evening = /\b(evenings?|dusk|twilight|after (?:school|dinner)|(?:at|by|around) (?:six|seven)(?:\b|:)|[5-8](?::[0-5]\d)?\s*p\.?\s*m\b)/i
  const acrossDays = /\b(earlier|later|last (?:week|month|time)|(?:weeks?|months?|days?) ago|used to|before|still|already|now|winter|summer|season|yesterday|usually|same time|today)\b/i
  return direct.test(words) || (fadingLight.test(words) && evening.test(words) && acrossDays.test(words))
}

export const eveningSkyKnowledge = 'Earth’s rotation makes the Sun appear to move across the sky each day. Earth’s tilted axis and its orbit mean the Sun’s path and the length of daylight change through the year. The Sun does not get cold in our winter. From the same place, the direction and time of sunset can change. Compare the sky or landmarks from a safe spot and never look directly at the Sun.'
