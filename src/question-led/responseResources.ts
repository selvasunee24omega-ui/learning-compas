import type { Pack, Resource } from '../pedagogy.js'
import type { AgeBand } from '../inquiry.js'

import {reviewedConcept} from './reviewedConcept.js'
export type ResponseCategory = 'representation'|'practical'|'storyAndHumour'|'expression'|'library'|'parentDepth'|'vocabulary'|'connections'
export type ResponseResources = Partial<Record<ResponseCategory, readonly string[]>>

// Only consume the authenticated release supplied by the existing release pipeline.
// Exact, unambiguous concept matching deliberately fails closed.
export function responseResources(question:string, band:AgeBand, pack:Pack|null|undefined, willing:boolean, observations:readonly string[]=[]):ResponseResources {
 if(!willing || !pack || band==='unknown' || !question.trim()) return {}
 const concept=reviewedConcept(question,band,pack)
 if(!concept) return {}
 const offerings=pack.offerings.filter(o=>o.status==='approved' && o.band===band && o.conceptId===concept && o.terms.length>0)
 const ids=new Set(offerings.flatMap(o=>o.resourceIds??(o.resourceId?[o.resourceId]:[])))
 const result:Partial<Record<ResponseCategory,string[]>>={}
 const add=(category:ResponseCategory,r:Resource)=>{
  const list=result[category]??(result[category]=[])
  if(!list.includes(r.id)) list.push(r.id)
 }
 for(const r of pack.resources) {
  if(!ids.has(r.id)||r.status!=='approved'||r.safe!==true||!r.bands.includes(band)||r.language!=='en'||!r.source?.trim()||r.rights==='unknown'||!r.detail||r.detail.entry==='later-only') continue
  if(r.href) {try {const u=new URL(r.href);if(u.protocol!=='https:'||u.username||u.password) continue}catch{continue}}
  else if(r.rights!=='original'||r.kind==='online') continue
  if(r.detail.discovery||r.kind==='look') add('representation',r)
  if(r.kind==='experiment'||r.kind==='field'||r.kind==='project') add('practical',r)
  // Joy requires its dedicated contextual policy; do not expose via generic retrieval.
  // Creative invitations likewise use the dedicated expression selector.
  
  if(!r.detail.joy && (r.detail.livingBook||r.kind==='online'||(r.kind==='read'&&!r.detail.knowledge&&!r.detail.claims?.length))) add('library',r)
  if(r.detail.knowledge||r.detail.claims?.length) add('parentDepth',r)
  if(r.detail.guidance?.vocabulary?.length) add('vocabulary',r)
  if(r.detail.connections?.length) add('connections',r)
 }
 const words=new Set(observations.join(' ').toLowerCase().match(/[a-z]{4,}/g)??[])
 const score=(id:string)=>{const r=pack.resources.find(r=>r.id===id);return new Set((r?.title.toLowerCase().match(/[a-z]{4,}/g)??[]).filter(w=>words.has(w))).size}
 for(const ids of Object.values(result)) ids.sort((a,b)=>score(b)-score(a))
 return result
}
