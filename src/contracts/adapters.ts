import {isKnowledgeRequest,type KnowledgeRepository,type ContextSelection} from './v1.js'
import {trustedKnowledge} from '../question-led/trustedKnowledge.js'
import {confirmedContinuity} from '../question-led/continuityContext.js'
import type {Pack} from '../pedagogy.js'
// Caller must supply the existing signature-verified release, not a draft catalogue.
export function localKnowledgeRepository(verified:Pack|null):KnowledgeRepository {
 return {async retrieve(request){
  if(!isKnowledgeRequest(request))return {ok:false,error:'invalid'}
  if(!verified||verified.version!==request.releaseVersion||request.locale!=='en')return {ok:true,value:null}
  const scoped:Pack={...verified,offerings:verified.offerings.filter(o=>o.band===request.band),resources:verified.resources.filter(r=>r.bands.some(b=>b===request.band))}
  const answer=trustedKnowledge(request.question,scoped,true,request.asOf)
  if(answer.kind!=='answer')return {ok:true,value:null}
  return {ok:true,value:{resourceId:answer.resourceId,releaseVersion:answer.version,source:answer.source,text:answer.text}}
 }}
}
export const localContextSelection:ContextSelection<Parameters<typeof confirmedContinuity>[0]> = {
 select(input){return {ok:true,value:confirmedContinuity(input)}}
}
