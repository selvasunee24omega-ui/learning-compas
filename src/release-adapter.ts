import {stage} from './content.js'
import type {Snapshot} from './content.js'
import type {Pack,Offering} from './pedagogy.js'
export type ReviewedMetadata={id:string;depth:Offering['depth'];terms:string[]}
export function adaptRelease(snapshot:Snapshot,metadata:ReviewedMetadata[]):Pack{
 const s=stage(snapshot)
 if([...s.concepts,...s.offerings,...s.edges].some(r=>r.status!=='approved'))throw Error('Release contains nonapproved records')
 const concepts=new Set(s.concepts.map(c=>c.id))
 const map=new Map(metadata.map(m=>[m.id,m]))
 if(map.size!==metadata.length)throw Error('Duplicate metadata')
 const offerings:Offering[]=[]
 for(const o of s.offerings){
 const m=map.get(o.id)
 if(!m||!concepts.has(o.conceptId)||!['E','C','D'].includes(o.triage))continue
 if(!['meaning','representation','relationships','procedure','reasoning','transfer','discernment'].includes(m.depth)||!Array.isArray(m.terms)||!m.terms.length||m.terms.some(t=>typeof t!=='string'||!t.trim()))throw Error('Invalid review metadata')
 offerings.push({id:o.id,conceptId:o.conceptId,band:o.band as Offering['band'],provision:o.triage==='D'?'discovery':'foundation',depth:m.depth,terms:m.terms,target:o.target,status:'approved',source:s.source+' | '+o.sourceRow})
 }
 return {version:s.version,offerings,resources:[]}
}
// Only call with a verified release and reviewed metadata. No active release is configured.
