export const depths = ['experiential','descriptive','relational','mechanistic','formal','foundational'] as const
export type Depth = typeof depths[number]
export type Representation = {depth:Depth; text:string; source:string; status:'draft'|'reviewed'; bridges?:string[]}
export function selectDepth(request: {depth:Depth; willing:boolean; knownBridges?:readonly string[]}, representations:readonly Representation[]) {
 if(!request.willing) return {kind:'pause' as const}
 const matches=representations.filter(r=>r.depth===request.depth && r.status==='reviewed' && r.text.trim() && validSource(r.source))
 if(matches.length!==1) return {kind:'gap' as const, message:'No unique reviewed explanation at this depth yet. Keep the question open.'}
 const representation=matches[0]
 // Legacy bridge labels are not sufficient evidence of a suitable analogy.
 const bridge=undefined
 return {kind:'answer' as const, representation, bridge}
}

 // A bridge is optional and must be explicitly familiar, relevant and reviewed.
export type ConceptBridge = {id:string; target:string; familiarSource:string; sharedRelationship:string; limitation:string; source:string; status:'draft'|'reviewed'; safe:boolean}
export function selectBridge(target:string, familiar:readonly string[], bridges:readonly ConceptBridge[], willing:boolean) {
 if(!willing) return undefined
 const matches=bridges.filter(b=>b.target===target&&b.status==='reviewed'&&b.safe===true&&familiar.includes(b.familiarSource)&&[b.id,b.sharedRelationship,b.limitation].every(s=>s.trim())&&validSource(b.source))
 return matches.length===1?matches[0]:undefined
}
function validSource(source:string) {
 try {const u=new URL(source);return u.protocol==='https:'&&!u.username&&!u.password} catch {return false}
}

import type { Pack } from '../pedagogy.js'
// The caller must supply the existing verified release, never a draft catalogue.
export function releasedBridge(question:string,band:string,familiar:readonly string[],verified:Pack|null|undefined,willing:boolean){
 if(!willing||!verified||!question.trim())return undefined
 const normalize=(s:string)=>s.trim().toLowerCase().replace(/[?!.]+$/,'').replace(/\s+/g,' ')
 const offerings=verified.offerings.filter(o=>o.status==='approved'&&o.band===band&&o.terms.some(t=>normalize(t)===normalize(question)))
 const targets=[...new Set(offerings.map(o=>o.conceptId))]
 if(targets.length!==1)return undefined
 const ids=new Set(offerings.flatMap(o=>o.resourceIds??(o.resourceId?[o.resourceId]:[])))
 const bridges:ConceptBridge[]=verified.resources.flatMap(r=>{
  const b=r.detail?.conceptualBridge
  return b&&ids.has(r.id)&&r.status==='approved'&&r.safe===true&&r.rights==='original'&&r.language==='en'&&r.bands.some(x=>x===band)?[{...b,status:'reviewed' as const,safe:true}]:[]
 })
 return selectBridge(targets[0],familiar,bridges,willing)
}

import {reviewedConcept} from './reviewedConcept.js'
import type {AgeBand} from '../inquiry.js'
import type {Resource} from '../pedagogy.js'
// Only explicit editorial dimension tags; never infer conceptual depth from offering depth.
export function releasedDepthOptions(question:string,band:AgeBand,pack:Pack|null|undefined,willing:boolean):{depth:Depth;resource:Resource}[]{
 if(!willing||!pack)return []
 const concept=reviewedConcept(question,band,pack)
 if(!concept)return []
 const ids=new Set(pack.offerings.filter(o=>o.status==='approved'&&o.band===band&&o.conceptId===concept).flatMap(o=>o.resourceIds??(o.resourceId?[o.resourceId]:[])))
 return pack.resources.flatMap(r=>{const d=r.detail?.conceptualDepth;return d&&depths.includes(d)&&ids.has(r.id)&&r.status==='approved'&&r.safe===true&&r.rights==='original'&&r.language==='en'&&r.bands.some(b=>b===band)&&r.detail?.knowledgeMode!=='current-affairs'&&Boolean(r.detail?.knowledge||r.detail?.claims?.length)&&Boolean(r.source?.trim())?[{depth:d,resource:r}]:[]})
}
