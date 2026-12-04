import type {Pack} from '../pedagogy.js'
import {resourceKnowledge} from '../question-led/trustedKnowledge.js'
export type IndexEntry={conceptId:string;resourceId:string;aliases:readonly string[];band:string;source:string}
export type ReleaseIndex={version:string;locale:string;asOf:string;entries:readonly IndexEntry[]}
export const normalizeAlias=(s:string)=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
 // Research-only index. Caller must provide authenticated release; approval flags alone are not authentication.
export function buildReleaseIndex(pack:Pack,locale:string,asOf:string):ReleaseIndex{
 const entries:IndexEntry[]=[]
 const unique=(ids:readonly string[])=>new Set(ids).size===ids.length
 if(!unique(pack.resources.map(r=>r.id))||!unique(pack.offerings.map(o=>o.id)))throw Error('Duplicate release identifiers')
 if(locale!=='en')return {version:pack.version,locale,asOf,entries}
 for(const o of pack.offerings){
  if(o.status!=='approved'||!o.source.trim()||!o.conceptId.trim())continue
  const aliases=[...new Set(o.terms.map(normalizeAlias).filter(Boolean))].sort()
  if(!aliases.length)continue
  for(const id of new Set(o.resourceIds??(o.resourceId?[o.resourceId]:[]))){
   const r=pack.resources.find(r=>r.id===id)
   if(!r||r.language!==locale||!r.bands.includes(o.band))continue
   const answer=resourceKnowledge(r,pack,true,asOf)
   if(answer.kind!=='answer')continue
   entries.push({conceptId:o.conceptId,resourceId:id,aliases,band:o.band,source:answer.source})
  }
 }
 return {version:pack.version,locale,asOf,entries:entries.sort((a,b)=>a.conceptId.localeCompare(b.conceptId)||a.resourceId.localeCompare(b.resourceId)||a.band.localeCompare(b.band))}
}
 // Candidate generation only, never a parent-facing answer or approval.
export function rankCandidates(index:ReleaseIndex,question:string,band:string,k=5){
 const q=normalizeAlias(question),tokens=new Set(q.split(' ').filter(Boolean))
 if(!tokens.size||!Number.isInteger(k)||k<1)return []
 const scored=index.entries.filter(e=>e.band===band).map(entry=>({entry,score:Math.max(...entry.aliases.map(a=>{
  if(a===q)return 2
  const words=new Set(a.split(' ')),overlap=[...words].filter(w=>tokens.has(w)).length
  return overlap/(new Set([...words,...tokens]).size||1)
 }))})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.entry.resourceId.localeCompare(b.entry.resourceId))
 return scored.slice(0,Math.min(k,50))
}
