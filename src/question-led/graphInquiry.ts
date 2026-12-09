import type {Pack} from '../pedagogy.js'
import {buildReleaseIndex,normalizeAlias} from '../retrieval/releaseIndex.js'
import {expandConcepts,type ReviewedEdge} from '../retrieval/graph.js'
import {decide} from '../inquiry.js'
import {validateFacilitationQuestion} from '../facilitation.js'
// Research adapter only: caller must authenticate pack AND edges together.
export function graphInquiry(words:string,pack:Pack,edges:readonly ReviewedEdge[],willing:boolean,asOf:string){
 if(!willing||['safety','wait','reflect','toddler'].includes(decide({text:words,ageBand:'6-9',readiness:'concrete',hazard:'unknown'}).invitation.id))return []
 const date=new Date(asOf+'T00:00:00Z')
 if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==asOf)return []
 const index=buildReleaseIndex(pack,'en',asOf)
 const seeds=index.entries.filter(e=>e.band==='6-9'&&e.aliases.includes(normalizeAlias(words)))
 const ids=[...new Set(seeds.map(e=>e.conceptId))]
 if(ids.length!==1)return []
 const seen=new Set<string>()
 return expandConcepts(index,ids,edges,'6-9',1).flatMap(({entry,via})=>{
  const edge=via[0]
  if(!edge||seen.has(entry.conceptId))return []
  const label=entry.aliases.find(a=>/^[a-z]+(?: [a-z]+){0,3}$/.test(a)&&!/\b(why|how|what|when|where|who|can|does|do|is|are)\b/.test(a))
  if(!label)return []
  const prompt=edge.relation==='application'?`Where might we encounter ${label} in everyday life?`:`What connection might there be with ${label}?`
  if(!validateFacilitationQuestion({prompt,anchor:'puzzle',reason:'Reviewed graph connection'}))return []
  seen.add(entry.conceptId)
  return [{prompt,practice:'LTP-05' as const,conceptId:ids[0],relatedConceptId:entry.conceptId,resourceId:entry.resourceId,edge,version:index.version}]
 })
}
