import {expressionRegistry} from './expression.js'
import type {ExpressionSpark} from './expression.js'
type Draft = Omit<ExpressionSpark,'review'> & {review:'draft';source:string}
type Evidence = {source:string;rights:string;safety:string;access:string}
const nonempty = (x:unknown):x is string => typeof x==='string' && !!x.trim()
const strings = (x:unknown):x is string[] => Array.isArray(x) && x.every(nonempty)
const keys = new Set<string>(expressionRegistry.map(x=>x.key))
export function stageExpressions(raw:unknown):Draft[] {
 if(!Array.isArray(raw)) throw Error('Invalid expression staging')
 const seen=new Set<string>()
 for(const s of raw){
  if(!s || !nonempty(s.id) || seen.has(s.id) || !keys.has(s.form) || s.review!=='draft' || s.ageBand!=='6-9' || !strings(s.tags) || !s.tags.length || !strings(s.materials) || !nonempty(s.prompt) || !nonempty(s.reason) || !nonempty(s.source) || (s.bridgeFrom!==undefined && (!strings(s.bridgeFrom) || s.bridgeFrom.some((k:string)=>!keys.has(k))))) throw Error('Invalid expression record')
  seen.add(s.id)
 }
 return raw as Draft[]
}
// Offline adapter only. Caller must verify signed exact bytes and reviewer trust first.
// This function does not itself verify signatures; never expose to untrusted runtime inputs.
export function adaptExpressionRelease(raw:unknown, approvedIds:readonly string[], evidence:Record<string,Evidence>):ExpressionSpark[]{
 const staged=stageExpressions(raw)
 const pending=new Set(approvedIds)
 if(pending.size!==approvedIds.length) throw Error('Duplicate expression approval')
 const out:ExpressionSpark[]=[]
 for(const s of staged){
  if(!pending.delete(s.id)) continue
  const proof=Object.hasOwn(evidence??{},s.id)?evidence[s.id]:undefined
  if(!proof || ![proof.source,proof.rights,proof.safety,proof.access].every(nonempty)) throw Error('Missing expression review evidence')
  const {id,form,bridgeFrom,tags,materials,ageBand,prompt,reason}=s
  out.push({id,form,bridgeFrom,tags:[...tags],materials:[...materials],ageBand,prompt,reason,review:'approved'})
 }
 if(pending.size) throw Error('Unknown expression approval')
 return out
}
