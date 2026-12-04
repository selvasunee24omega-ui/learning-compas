import type {Pack} from '../pedagogy.js'
import {selectExpression} from '../expression.js'
import type {ExpressionRequest,ExpressionSpark} from '../expression.js'
const normalize=(s:string)=>s.trim().toLowerCase().replace(/[?!.]+$/,'').replace(/\s+/g,' ')
// Both inputs must originate from the authenticated release pipeline.
export function contextualExpression(question:string,pack:Pack|null|undefined,sparks:readonly ExpressionSpark[],request:Omit<ExpressionRequest,'contextTags'>,policy:{willing:boolean;safe:boolean;paused:boolean},skipped:readonly string[]=[]){
 if(!policy.willing||!policy.safe||policy.paused||request.declined||request.creating||!pack||!question.trim()) return null
 const concepts=new Set(pack.offerings.filter(o=>o.status==='approved'&&o.band==='6-9'&&o.terms.some(t=>normalize(t)===normalize(question))).map(o=>o.conceptId))
 if(concepts.size!==1) return null
 return selectExpression({...request,contextTags:[...concepts]},sparks,skipped)
}
