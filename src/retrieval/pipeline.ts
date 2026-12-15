import type {Pack} from '../pedagogy.js'
import {buildReleaseIndex,normalizeAlias,rankCandidates} from './releaseIndex.js'
import {rankBM25} from './bm25.js'
import {expandConcepts,type ReviewedEdge} from './graph.js'
import {rankVectors,type VectorIndex,type QueryVector} from './vector.js'
import {decideRetrieval,type RetrievalContext} from './decision.js'
import type {RankedChannel,Channel} from './fusion.js'
// Research only. Verified pack and edges must be authenticated by caller.
export function runRetrieval(ctx:RetrievalContext,verified:Pack|null,options:{edges?:readonly ReviewedEdge[];vectors?:VectorIndex;queryVector?:QueryVector}={}){
 if(ctx.safetyHold)return {kind:'safety' as const}
 if(!ctx.willing||ctx.intent==='unsure')return {kind:'pause' as const}
 if(!verified)return {kind:'gap' as const,candidates:[]}
 const date=new Date(ctx.asOf+'T00:00:00Z')
 if(!/^\d{4}-\d{2}-\d{2}$/.test(ctx.asOf)||!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==ctx.asOf||ctx.locale!=='en'||!ctx.question.trim())return {kind:'gap' as const,candidates:[]}
 const index=buildReleaseIndex(verified,ctx.locale,ctx.asOf)
 const channel=(name:Channel,entries:RankedChannel['entries']):RankedChannel=>({channel:name,releaseVersion:index.version,locale:index.locale,entries})
 const exact=index.entries.filter(e=>e.band===ctx.band&&e.aliases.includes(normalizeAlias(ctx.question)))
 const lexical=rankCandidates(index,ctx.question,ctx.band).map(x=>x.entry)
 const bm25=rankBM25(index,ctx.question,ctx.band).map(x=>x.entry)
 const channels=[channel('exact',exact),channel('jaccard',lexical),channel('bm25',bm25)]
 if(options.edges&&new Set(exact.map(e=>e.conceptId)).size===1)channels.push(channel('graph',expandConcepts(index,exact.map(e=>e.conceptId),options.edges,ctx.band).map(x=>x.entry)))
 if(options.vectors&&options.queryVector)channels.push(channel('vector',rankVectors(index,options.vectors,options.queryVector,ctx.band).map(x=>x.entry)))
 return decideRetrieval(ctx,verified,index,channels)
}

import {confirmedContinuity} from '../question-led/continuityContext.js'
type ContinuityInput=Parameters<typeof confirmedContinuity>[0]
// Local, ephemeral sidecar: never concatenate journal text into a knowledge query.
export function runContextualRetrieval(ctx:RetrievalContext,verified:Pack|null,continuity:ContinuityInput,options:Parameters<typeof runRetrieval>[2]={}){
 const outcome=runRetrieval(ctx,verified,options)
 if(outcome.kind==='safety'||outcome.kind==='pause'||!verified||ctx.locale!=='en'||!ctx.question.trim())return {outcome,connections:[]}
 const date=new Date(ctx.asOf+'T00:00:00Z')
 if(!/^\d{4}-\d{2}-\d{2}$/.test(ctx.asOf)||!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==ctx.asOf)return {outcome,connections:[]}
 if(!continuity.parentConfirmed||!continuity.willing)return {outcome,connections:[]}
 const index=buildReleaseIndex(verified,ctx.locale,ctx.asOf)
 const current=new Set(index.entries.filter(e=>e.band===ctx.band&&e.aliases.includes(normalizeAlias(ctx.question))).map(e=>e.conceptId))
 if(current.size!==1)return {outcome,connections:[]}
 const scoped=index.entries.filter(e=>e.band===ctx.band)
 const connections=confirmedContinuity(continuity).flatMap((moment,order)=>{
  const words=normalizeAlias(moment.words)
  const matches=scoped.flatMap(e=>e.aliases.filter(a=>a===words||(a.split(' ').length>=2&&(' '+words+' ').includes(' '+a+' '))).map(a=>({conceptId:e.conceptId,score:a===words?2:1})))
  if(new Set(matches.map(m=>m.conceptId)).size!==1||!current.has(matches[0]?.conceptId))return []
  return [{moment,order,score:Math.max(...matches.map(m=>m.score))}]
 }).sort((a,b)=>b.score-a.score||a.order-b.order).slice(0,3).map(x=>x.moment)
 return {outcome,connections}
}
