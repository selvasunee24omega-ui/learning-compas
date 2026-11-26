export type Status='draft'|'approved'|'withdrawn'
export type EdgeType='supports'|'requires_for'|'represents'|'generalizes'|'applies_in'|'contrasts_with'|'related_to'|'equivalent_to'
export type Concept={id:string;label:string;candidateCanonical:string;aliasStatus:string;status:Status;sourceRow:string}
export type Offering={id:string;conceptId:string;band:string;triage:string;target:string;sourceRow:string;status:Status}
export type Edge={from:string;to:string;type:EdgeType;status:Status;sourceRow:string}
export type Snapshot={schemaVersion:1;version:string;source:string;concepts:Concept[];offerings:Offering[];edges:Edge[]}
export function validate(s:Snapshot):string[]{
 const errors:string[]=[]
 if(!s||s.schemaVersion!==1||!s.version||!s.source||!Array.isArray(s.concepts)||!Array.isArray(s.offerings)||!Array.isArray(s.edges))return ['invalid snapshot']
 const ids=new Set<string>(),offers=new Set<string>(),edges=new Set<string>()
 const status=(v:unknown)=>['draft','approved','withdrawn'].includes(String(v))
 for(const c of s.concepts){if(!c||typeof c.id!=='string'||!c.label||!c.sourceRow||!status(c.status)||ids.has(c.id))errors.push('invalid/duplicate concept');else ids.add(c.id)}
 for(const c of s.concepts)if(c&&!ids.has(c.candidateCanonical))errors.push('dangling alias '+c.id)
 for(const o of s.offerings){if(!o||!o.id||offers.has(o.id)||!ids.has(o.conceptId)||!['0-3','3-6','6-9','9-12','12-15','15-18'].includes(o.band)||!['P','E','C','D','S'].includes(o.triage)||typeof o.target!=='string'||!o.target.trim()||!o.sourceRow||!status(o.status))errors.push('invalid/duplicate offering '+String(o?.id)+' band='+String(o?.band)+' triage='+String(o?.triage)+' conceptExists='+String(ids.has(o?.conceptId))+' status='+String(o?.status));else offers.add(o.id)}
 const graph=new Map<string,string[]>()
 for(const e of s.edges){if(!e){errors.push('invalid edge');continue}const key=JSON.stringify([e.from,e.to,e.type]);if(edges.has(key)||!ids.has(e.from)||!ids.has(e.to)||e.from===e.to||!e.sourceRow||!status(e.status)||!['supports','requires_for','represents','generalizes','applies_in','contrasts_with','related_to','equivalent_to'].includes(e.type))errors.push('invalid/duplicate edge');edges.add(key);if(e.type==='requires_for'&&e.status==='approved')graph.set(e.from,[...(graph.get(e.from)??[]),e.to])}
 const active=new Set<string>(),done=new Set<string>();function visit(id:string):boolean{if(active.has(id))return true;if(done.has(id))return false;active.add(id);for(const next of graph.get(id)??[])if(visit(next))return true;active.delete(id);done.add(id);return false}
 if([...graph.keys()].some(visit))errors.push('approved prerequisite cycle')
 return errors
}
export function stage(raw:unknown):Snapshot{const s=raw as Snapshot;const errors=validate(s);if(errors.length)throw new Error(errors.join('; '));return structuredClone(s)}
// Publication is deliberately a separate gate; review decisions must be bound to an immutable snapshot by the future authenticated service.
export function release(s:Snapshot){const v=stage(s);const concepts=v.concepts.filter(c=>c.status==='approved');const ids=new Set(concepts.map(c=>c.id));return {...v,concepts,offerings:v.offerings.filter(o=>o.status==='approved'&&ids.has(o.conceptId)),edges:v.edges.filter(e=>e.status==='approved'&&ids.has(e.from)&&ids.has(e.to))}}

type Row={raw:string;line:number;c:string[]}
type Raw={schemaVersion:1;source:string;status:'draft';concepts:Row[];targets:Row[];triage:Row[];edges:Row[]}
export function importRows(raw:Raw,version:string):Snapshot{
 if(raw.schemaVersion!==1||raw.status!=='draft'||!raw.source||!version)throw Error('Invalid source')
 const map=(rows:Row[])=>{const m=new Map<string,Row>();for(const r of rows){if(!Number.isInteger(r.line)||r.line<1||r.raw.split('|').slice(1,-1).map(x=>x.trim()).join('\u0000')!==r.c.join('\u0000')||! /^[NAGMRDLX]\d{2}$/.test(r.c[0])||m.has(r.c[0]))throw Error('Invalid source row');m.set(r.c[0],r)}return m}
 const c=map(raw.concepts),t=map(raw.targets),p=map(raw.triage),g=map(raw.edges)
 for(const m of [t,p,g])if(m.size!==c.size||[...m.keys()].some(k=>!c.has(k)))throw Error('Coverage mismatch')
 const sourceRow=(r:Row)=>'line '+r.line+': '+r.raw
 const s:Snapshot={schemaVersion:1,version,source:raw.source,concepts:[],offerings:[],edges:[]}
 const bands=['0-3','3-6','6-9','9-12','12-15','15-18']
 for(const [id,r] of c){const k='math:'+id,a=t.get(id)!,q=p.get(id)!,e=g.get(id)!;if(r.c.length!==4||!['retain','candidate alias'].includes(r.c[3])||q.c.length!==7||e.c.length!==2)throw Error('Invalid row width or alias')
 s.concepts.push({id:k,label:r.c[1],candidateCanonical:'math:'+r.c[2],aliasStatus:r.c[3],status:'draft',sourceRow:sourceRow(r)})
 const offset=id.startsWith('N')?1:2
 for(let i=0;i<6;i++){const target=a.c[offset+i],triage=q.c[i+1];if(!target||(target==='—')!==(triage==='—'))throw Error('Target mismatch '+id);if(target!=='—')s.offerings.push({id:k+':'+bands[i],conceptId:k,band:bands[i],triage,target,status:'draft',sourceRow:sourceRow(a)+'; '+sourceRow(q)})}
 for(const v of e.c[1]==='—'?[]:e.c[1].split(',').map(x=>x.trim()))s.edges.push({from:'math:'+v,to:k,type:'supports',status:'draft',sourceRow:sourceRow(e)})
 }
 return stage(s)
}
