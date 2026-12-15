import type { InquiryRecord } from './inquiryPolicy'
export type Node = { id:string; aliases:string[]; record:InquiryRecord }
export type Edge = { from:string; to:string; relation:'foundation'|'depth'|'related'|'application'; status:'draft'|'reviewed'; source:string }
export type Release = { version:string; nodes:Node[]; edges:Edge[] }
const norm=(s:string)=>s.toLowerCase().trim().replace(/[?!.]+$/,'').replace(/\s+/g,' ')
export function loadGraph(release:Release, canonicalIds:ReadonlySet<string>) {
 const nodes=new Map<string,Node>()
 const seen=new Set<string>()
 for(const n of release.nodes) {
  if(seen.has(n.id)) throw Error('Duplicate concept '+n.id)
  seen.add(n.id)
  if(!canonicalIds.has(n.id)) throw Error('Unknown concept '+n.id)
  if(n.record.status==='reviewed' && /^https:\/\//.test(n.record.source) && [n.record.answer,n.record.mechanism,n.record.evidence,n.record.uncertainty].every(s=>s.trim())) nodes.set(n.id,n)
 }
 const edges=release.edges.filter(e=>e.status==='reviewed' && /^https:\/\//.test(e.source) && nodes.has(e.from) && nodes.has(e.to))
 return {nodes,edges}
}
export function lookup(graph:ReturnType<typeof loadGraph>, question:string) {
 const q=norm(question)
 return [...graph.nodes.values()].filter(n=>[n.record.question,...n.aliases].some(a=>norm(a)===q))
}
export function related(graph:ReturnType<typeof loadGraph>, id:string, limit=3) {
 if(!graph.nodes.has(id)) return []
 const seen=new Set([id]), queue=[id], result:Node[]=[]
 const cap=Math.max(0,Math.min(10,Math.floor(limit)))
 while(queue.length && result.length<cap) {
  const current=queue.shift()!
  for(const e of graph.edges.filter(e=>e.from===current)) {
   if(seen.has(e.to)) continue
   seen.add(e.to); queue.push(e.to); result.push(graph.nodes.get(e.to)!)
   if(result.length>=cap) break
  }
 }
 return result
}
// No authorized release supplied yet. Never promote draft Atlas entries automatically.
export const runtimeGraph=loadGraph({version:'unreleased',nodes:[],edges:[]},new Set<string>())
