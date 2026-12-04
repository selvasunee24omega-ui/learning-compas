import { revisionHistory, knowledgeGap } from './epistemicIntegrity.js'
import type { Pack } from '../pedagogy.js'

const normalize = (s:string) => s.trim().toLowerCase().replace(/[?!.]+$/,'').replace(/\s+/g,' ')
export function trustedKnowledge(question:string, verified:Pack|null|undefined, willing:boolean, selection?:{band:string;depth:'meaning'|'relationships'}) {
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
 return {kind:'answer' as const, text:claims ? claims.map(c=>c.text).join(' ') : r.detail!.knowledge!,claims,revisions:history?.kind==='valid'?history.revisions:undefined,integrity:claims?'structured' as const:'legacy' as const,source:r.source!,resourceId:r.id,version:verified.version}
}
