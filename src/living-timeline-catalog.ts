import {validEvent} from './living-timeline.js'
import type {Event} from './living-timeline.js'
import {stage} from './content.js'
export type CatalogEvent=Omit<Event,'reviewed'> & {conceptIds:string[];domains:string[];status:'draft'|'approved'|'withdrawn'}
export type Catalog={schemaVersion:1;knowledgeVersion:string;events:CatalogEvent[]}
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v)
const strings=(v:unknown):v is string[]=>Array.isArray(v)&&v.length>0&&v.every(x=>typeof x==='string'&&x.trim().length>0)&&new Set(v).size===v.length
// Staging only. Neither status nor version matching authenticates a release.
export function stageTimelineCatalog(raw:unknown,knowledge:unknown):Catalog{
 const s=stage(knowledge)
 if(!obj(raw)||raw.schemaVersion!==1||raw.knowledgeVersion!==s.version||!Array.isArray(raw.events))throw Error('Invalid catalog binding')
 const ids=new Set<string>(), concepts=new Map(s.concepts.map(c=>[c.id,c.status]))
 for(const e of raw.events){
  if(!obj(e)||!validEvent({...e,reviewed:true})||!strings(e.conceptIds)||!strings(e.domains)||!e.domains.includes(String(e.domain))||!['draft','approved','withdrawn'].includes(String(e.status))||ids.has(String(e.id)))throw Error('Invalid event')
  if(e.conceptIds.some(id=>!concepts.has(id)||(e.status==='approved'&&concepts.get(id)!=='approved')))throw Error('Invalid concept link')
  ids.add(String(e.id))
 }
 return structuredClone(raw) as Catalog
}
