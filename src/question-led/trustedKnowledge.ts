import { validCivicClaim } from './civicIntegrity.js'
import type { Claim } from './epistemicIntegrity.js'
import { revisionHistory, knowledgeGap } from './epistemicIntegrity.js'
import type { Pack, Resource } from '../pedagogy.js'

const normalize = (s:string) => s.trim().toLowerCase().replace(/[?!.]+$/,'').replace(/\s+/g,' ')
function civicAllowed(resource:Resource, claims:readonly Claim[]|undefined, asOf:string) {
 const marked=resource.detail?.knowledgeMode==='current-affairs'
 if(marked && (!claims?.length || !claims.every(c=>validCivicClaim(c,asOf))))return false
 return !claims?.some(c=>'civic' in c && !validCivicClaim(c,asOf))
}
export function trustedKnowledge(question:string, verified:Pack|null|undefined, willing:boolean, asOfOrSelection:string|{band:string;depth:'meaning'|'relationships'}=new Date().toISOString().slice(0,10)) {
 const asOf=typeof asOfOrSelection==='string'?asOfOrSelection:new Date().toISOString().slice(0,10)
 const selection=typeof asOfOrSelection==='string'?undefined:asOfOrSelection
 if(!willing) return {kind:'pause' as const}
 const gap = {kind:'gap' as const,message:'We do not have a unique reviewed explanation here yet. That does not mean nobody knows the answer.'}
 if(!verified || !question.trim()) return gap
 const matches=verified.offerings.filter(o=>o.status==='approved' && (!selection || (o.band===selection.band && o.depth===selection.depth)) && o.terms.some(t=>normalize(t)===normalize(question)))
 if(new Set(matches.map(o=>o.conceptId)).size!==1) return gap
 const ids=new Set(matches.flatMap(o=>o.resourceIds??(o.resourceId?[o.resourceId]:[])))
 const resources=verified.resources.filter(r=>ids.has(r.id)&&r.status==='approved'&&r.safe===true&&r.rights==='original'&&r.language==='en'&&Boolean(r.source?.trim())&&(r.detail?.claims !== undefined ? revisionHistory(r.detail.claims,r.detail.claimRevisions??[]).kind==='valid' : Boolean(r.detail?.knowledge?.trim()))&&matches.some(o=>(o.resourceIds??(o.resourceId?[o.resourceId]:[])).includes(r.id)&&r.bands.includes(o.band)))
 if(resources.length!==1) return gap
 const r=resources[0]
 const history=r.detail?.claims!==undefined?revisionHistory(r.detail.claims,r.detail.claimRevisions??[]):undefined
 if(history?.kind==='invalid') return {...gap,message:knowledgeGap.message}
 const claims=history?.kind==='valid'?history.active:undefined
 if(!civicAllowed(r,claims,asOf))return {...gap,message:'Current affairs information needs renewed review before it can be shared.'}
 return {kind:'answer' as const, text:claims ? claims.map(c=>c.text).join(' ') : r.detail!.knowledge!,claims,revisions:history?.kind==='valid'?history.revisions:undefined,integrity:claims?'structured' as const:'legacy' as const,source:r.source!,resourceId:r.id,version:verified.version}
}

export function resourceKnowledge(resource:Resource,verified:Pack|null|undefined,willing:boolean, asOf=new Date().toISOString().slice(0,10)){
 if(!willing)return {kind:'pause' as const}
 const gap={kind:'gap' as const,message:knowledgeGap.message}
 const matches=verified?.resources.filter(r=>r.id===resource.id&&r.status==='approved'&&r.safe===true&&r.rights==='original'&&r.language==='en'&&Boolean(r.source?.trim()))??[]
 if(matches.length!==1)return gap
 const r=matches[0]
 if(r.detail?.claims!==undefined){
  const history=revisionHistory(r.detail.claims,r.detail.claimRevisions??[])
  if(history.kind!=='valid')return gap
  if(!civicAllowed(r,history.active,asOf))return {...gap,message:'Current affairs information needs renewed review before it can be shared.'}
  return {kind:'answer' as const,text:history.active.map(c=>c.text).join(' '),claims:history.active,source:r.source!}
 }
 if(!civicAllowed(r,undefined,asOf)||r.detail?.claimRevisions!==undefined||!r.detail?.knowledge?.trim())return gap
 return {kind:'answer' as const,text:r.detail.knowledge,claims:undefined,source:r.source!}
}
