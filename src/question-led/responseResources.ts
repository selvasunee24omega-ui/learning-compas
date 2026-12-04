import type { Pack, Resource } from '../pedagogy.js'
import type { AgeBand } from '../inquiry.js'

const normalize = (s:string) => s.trim().toLowerCase().replace(/[?!.]+$/,'').replace(/\s+/g,' ')
export type ResponseCategory = 'representation'|'practical'|'storyAndHumour'|'expression'|'library'|'parentDepth'|'vocabulary'|'connections'
export type ResponseResources = Partial<Record<ResponseCategory, readonly string[]>>

// Only consume the authenticated release supplied by the existing release pipeline.
// Exact, unambiguous concept matching deliberately fails closed.
export function responseResources(question:string, band:AgeBand, pack:Pack|null|undefined, willing:boolean):ResponseResources {
 if(!willing || !pack || band==='unknown' || !question.trim()) return {}
 const offerings=pack.offerings.filter(o=>o.status==='approved' && o.band===band && o.terms.some(t=>normalize(t)===normalize(question)))
 if(new Set(offerings.map(o=>o.conceptId)).size!==1) return {}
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
  if(r.kind==='experiment'||r.kind==='field') add('practical',r)
  if(r.detail.joy) add('storyAndHumour',r)
  if(r.kind==='creative') add('expression',r)
  if(r.detail.livingBook||r.kind==='read'||r.kind==='online') add('library',r)
  if(r.detail.knowledge||r.detail.claims?.length) add('parentDepth',r)
  if(r.detail.guidance?.vocabulary?.length) add('vocabulary',r)
  if(r.detail.connections?.length) add('connections',r)
 }
 return result
}
