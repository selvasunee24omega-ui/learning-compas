import type {ReleaseIndex,IndexEntry} from './releaseIndex.js'
export type ReviewedEdge={from:string;to:string;relation:'prerequisite'|'related'|'application';source:string;status:'approved'|'draft';releaseVersion:string}
export type GraphCandidate={entry:IndexEntry;via:readonly ReviewedEdge[]}
 // Research-only: edges must originate in the authenticated release, not family records.
export function expandConcepts(index:ReleaseIndex,seeds:readonly string[],edges:readonly ReviewedEdge[],band:string,maxDepth=2,limit=20):GraphCandidate[]{
 if(!Number.isInteger(maxDepth)||maxDepth<1||maxDepth>3||!Number.isInteger(limit)||limit<1)return []
 const entries=index.entries.filter(e=>e.band===band),known=new Set(entries.map(e=>e.conceptId))
 const eligible=edges.filter(e=>e.status==='approved'&&e.releaseVersion===index.version&&e.source.trim()&&known.has(e.from)&&known.has(e.to)&&['prerequisite','related','application'].includes(e.relation)).sort((a,b)=>a.to.localeCompare(b.to)||a.from.localeCompare(b.from)||a.relation.localeCompare(b.relation)||a.source.localeCompare(b.source))
 const visited=new Set(seeds.filter(s=>known.has(s))),queue=[...visited].sort().map(id=>({id,via:[] as ReviewedEdge[]}))
 const result:GraphCandidate[]=[]
 for(let i=0;i<queue.length&&result.length<Math.min(limit,50);i++){
 const node=queue[i];if(node.via.length>=maxDepth)continue
 for(const edge of eligible){
 if(edge.from!==node.id||visited.has(edge.to))continue
 visited.add(edge.to);const via=[...node.via,edge];queue.push({id:edge.to,via})
 for(const entry of entries.filter(e=>e.conceptId===edge.to)){
 if(result.length>=Math.min(limit,50))break
 result.push({entry,via})
 }
 if(result.length>=Math.min(limit,50))break
 }
 }
 return result
}
