import type { Pack } from '../pedagogy.js'

const normalize = (s:string) => s.trim().toLowerCase().replace(/[?!.]+$/,'').replace(/\s+/g,' ')
export function trustedKnowledge(question:string, verified:Pack|null|undefined, willing:boolean) {
 if(!willing) return {kind:'pause' as const}
 const gap = {kind:'gap' as const,message:'No unique reviewed explanation matches this question yet. Keep the question open.'}
 if(!verified || !question.trim()) return gap
 const matches=verified.offerings.filter(o=>o.status==='approved' && o.terms.some(t=>normalize(t)===normalize(question)))
 if(new Set(matches.map(o=>o.conceptId)).size!==1) return gap
 const ids=new Set(matches.flatMap(o=>o.resourceIds??(o.resourceId?[o.resourceId]:[])))
 const resources=verified.resources.filter(r=>ids.has(r.id)&&r.status==='approved'&&r.safe===true&&r.rights==='original'&&r.language==='en'&&Boolean(r.source?.trim())&&Boolean(r.detail?.knowledge?.trim())&&matches.some(o=>(o.resourceIds??(o.resourceId?[o.resourceId]:[])).includes(r.id)&&r.bands.includes(o.band)))
 if(resources.length!==1) return gap
 const r=resources[0]
 return {kind:'answer' as const, text:r.detail!.knowledge!,source:r.source!,resourceId:r.id,version:verified.version}
}
