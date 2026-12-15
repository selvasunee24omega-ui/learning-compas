import type {Pack} from '../pedagogy.js'
import type {AgeBand} from '../inquiry.js'
export const normalizeQuestion=(s:string)=>s.normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[?!.]+$/g,'').trim().replace(/\s+/g,' ')
export function reviewedConcept(question:string,band:AgeBand,pack:Pack|null|undefined):string|null {
 if(!pack||band==='unknown'||!question.trim()) return null
 const q=normalizeQuestion(question.trim())
 const matches=pack.offerings.filter(o=>o.status==='approved'&&o.band===band&&o.terms.some(t=>normalizeQuestion(t.trim())===q))
 const concepts=new Set(matches.map(o=>o.conceptId))
 return concepts.size===1?[...concepts][0]:null
}
