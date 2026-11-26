export type Status='draft'|'approved'|'withdrawn'
export type EdgeType='supports'|'requires_for'|'represents'|'generalizes'|'applies_in'|'contrasts_with'|'related_to'|'equivalent_to'
export type Concept={id:string;label:string;candidateCanonical:string;aliasStatus:string;status:Status;sourceRow:string}
export type Offering={id:string;conceptId:string;band:string;triage:string;target:string;status:Status}
export type Edge={from:string;to:string;type:EdgeType;status:Status;sourceRow:string}
export type Snapshot={schemaVersion:1;version:string;source:string;concepts:Concept[];offerings:Offering[];edges:Edge[]}
export function validate(s:Snapshot):string[]{
 const errors:string[]=[]
 if(!s||s.schemaVersion!==1||!s.version||!s.source||!Array.isArray(s.concepts)||!Array.isArray(s.offerings)||!Array.isArray(s.edges))return ['invalid snapshot']
 const ids=new Set<string>(),offers=new Set<string>(),edges=new Set<string>()
 const status=(v:unknown)=>['draft','approved','withdrawn'].includes(String(v))
 for(const c of s.concepts){if(!c||typeof c.id!=='string'||!c.label||!c.sourceRow||!status(c.status)||ids.has(c.id))errors.push('invalid/duplicate concept');else ids.add(c.id)}
 for(const c of s.concepts)if(c&&!ids.has(c.candidateCanonical))errors.push('dangling alias '+c.id)
 for(const o of s.offerings){if(!o||!o.id||offers.has(o.id)||!ids.has(o.conceptId)||!['0-3','3-6','6-9','9-12','12-15','15-18'].includes(o.band)||!['P','E','C','D','S'].includes(o.triage)||typeof o.target!=='string'||!o.target.trim()||!status(o.status))errors.push('invalid/duplicate offering');else offers.add(o.id)}
 const graph=new Map<string,string[]>()
 for(const e of s.edges){if(!e){errors.push('invalid edge');continue}const key=JSON.stringify([e.from,e.to,e.type]);if(edges.has(key)||!ids.has(e.from)||!ids.has(e.to)||e.from===e.to||!e.sourceRow||!status(e.status)||!['supports','requires_for','represents','generalizes','applies_in','contrasts_with','related_to','equivalent_to'].includes(e.type))errors.push('invalid/duplicate edge');edges.add(key);if(e.type==='requires_for'&&e.status==='approved')graph.set(e.from,[...(graph.get(e.from)??[]),e.to])}
 const active=new Set<string>(),done=new Set<string>();function visit(id:string):boolean{if(active.has(id))return true;if(done.has(id))return false;active.add(id);for(const next of graph.get(id)??[])if(visit(next))return true;active.delete(id);done.add(id);return false}
 if([...graph.keys()].some(visit))errors.push('approved prerequisite cycle')
 return errors
}
export function stage(raw:unknown):Snapshot{const s=raw as Snapshot;const errors=validate(s);if(errors.length)throw new Error(errors.join('; '));return structuredClone(s)}
// Publication is deliberately a separate gate; review decisions must be bound to an immutable snapshot by the future authenticated service.
export function release(s:Snapshot){const v=stage(s);const concepts=v.concepts.filter(c=>c.status==='approved');const ids=new Set(concepts.map(c=>c.id));return {...v,concepts,offerings:v.offerings.filter(o=>o.status==='approved'&&ids.has(o.conceptId)),edges:v.edges.filter(e=>e.status==='approved'&&ids.has(e.from)&&ids.has(e.to))}}
