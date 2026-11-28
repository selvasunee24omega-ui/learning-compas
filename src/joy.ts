import type { Resource, Offering } from './pedagogy.js'
import { decide } from './inquiry.js'
import type { InquiryContext } from './inquiry.js'
export const joyModes = ['story','humour','riddle','role-play','play','analogy'] as const
export type JoyMode = typeof joyModes[number]
export type JoyDetail = {
 mode: JoyMode
 purpose: 'encounter'|'explanation'|'expression'|'reflection'
 fictional: boolean
 factualNote: string
 culturalContext: string
 accessibleAlternative: string
}
export function validJoy(value: unknown): value is JoyDetail {
 const j = value as JoyDetail
 return Boolean(j && joyModes.includes(j.mode) &&
 ['encounter','explanation','expression','reflection'].includes(j.purpose) &&
 typeof j.fictional === 'boolean' &&
 [j.factualNote,j.culturalContext,j.accessibleAlternative].every(v=>typeof v==='string' && Boolean(v.trim())))
}
export type JoyContext = {
 inquiry: InquiryContext
 language: string
 conceptId: string
 paused: boolean
 declined: boolean
 distressed: boolean
 sensitive: boolean
 privateInner: boolean
 directAnswer: boolean
 requestedMode?: JoyMode
}
 // Only call with the existing signed-release pack and policy-approved encounter.
export function selectJoy(ctx: JoyContext, matches: readonly Offering[], resources: readonly Resource[]): Resource | null {
 if(ctx.paused || ctx.declined || ctx.distressed || ctx.sensitive || ctx.privateInner || ctx.directAnswer ||
 ctx.inquiry.hazard !== 'none-reported' || ['safety','wait','reflect','toddler','teach'].includes(decide(ctx.inquiry).invitation.id) || ctx.inquiry.ageBand !== '6-9' || ctx.inquiry.readiness === 'unknown' ||
 !ctx.requestedMode || !ctx.conceptId.trim()) return null
 const ids = new Set(matches.filter(o=>o.status==='approved' && o.conceptId===ctx.conceptId && o.band===ctx.inquiry.ageBand &&
 (ctx.inquiry.readiness==='abstract'||['meaning','representation','relationships','procedure'].includes(o.depth)))
 .flatMap(o=>o.resourceIds ?? (o.resourceId?[o.resourceId]:[])))
 return resources.find(r=>ids.has(r.id) && r.status==='approved' && r.safe===true &&
 r.rights==='original' && Boolean(r.source?.trim()) && r.language===ctx.language &&
 r.bands.includes('6-9') && r.detail?.entry==='any-suitable-stage' &&
 validJoy(r.detail?.joy) && r.detail.joy.mode===ctx.requestedMode) ?? null
}
