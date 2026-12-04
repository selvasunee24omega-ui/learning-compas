import type {Pack} from '../pedagogy.js'
import {trustedKnowledge,resourceKnowledge} from '../question-led/trustedKnowledge.js'
import type {ReleaseIndex} from './releaseIndex.js'
import {fuseRanks,type RankedChannel} from './fusion.js'
export type RetrievalContext={question:string;band:string;locale:string;asOf:string;willing:boolean;safetyHold:boolean;intent:'explain'|'explore'|'unsure'}
 // Research orchestration: candidate scores never authorize factual answers.
export function decideRetrieval(ctx:RetrievalContext,verified:Pack|null,index:ReleaseIndex,channels:readonly RankedChannel[]){
 if(ctx.safetyHold)return {kind:'safety' as const}
 if(!ctx.willing||ctx.intent==='unsure')return {kind:'pause' as const}
 const gap={kind:'gap' as const,candidates:[]}
 if(!verified||verified.version!==index.version||ctx.locale!==index.locale||ctx.locale!=='en'||ctx.asOf!==index.asOf||!ctx.question.trim())return gap
 const date=new Date(ctx.asOf+'T00:00:00Z')
 if(!/^\d{4}-\d{2}-\d{2}$/.test(ctx.asOf)||!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==ctx.asOf)return gap
 const scoped:Pack={...verified,offerings:verified.offerings.filter(o=>o.band===ctx.band),resources:verified.resources.filter(r=>r.bands.some(b=>b===ctx.band))}
 const candidates=fuseRanks(index,channels,ctx.band).filter(c=>scoped.offerings.some(o=>o.status==='approved'&&o.conceptId===c.entry.conceptId&&(o.resourceIds??(o.resourceId?[o.resourceId]:[])).includes(c.entry.resourceId))&&scoped.resources.some(r=>r.id===c.entry.resourceId&&r.status==='approved'&&r.safe===true&&r.rights==='original'&&r.language===ctx.locale&&resourceKnowledge(r,scoped,true,ctx.asOf).kind==='answer'))
 if(ctx.intent==='explore')return {kind:'explore' as const,candidates}
 const answer=trustedKnowledge(ctx.question,scoped,true,ctx.asOf)
 return answer.kind==='answer'?{kind:'answer' as const,answer}:{kind:'gap' as const,candidates}
}
