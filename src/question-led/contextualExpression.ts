import type {Pack} from '../pedagogy.js'
import {selectExpression} from '../expression.js'
import type {ExpressionRequest,ExpressionSpark} from '../expression.js'
import {reviewedConcept} from './reviewedConcept.js'
// Both inputs must originate from the authenticated release pipeline.
export function contextualExpression(question:string,pack:Pack|null|undefined,sparks:readonly ExpressionSpark[],request:Omit<ExpressionRequest,'contextTags'>,policy:{willing:boolean;safe:boolean;paused:boolean},skipped:readonly string[]=[]){
 if(!policy.willing||!policy.safe||policy.paused||request.declined||request.creating||!pack||!question.trim()) return null
 const concept=reviewedConcept(question,'6-9',pack)
 if(!concept) return null
 return selectExpression({...request,contextTags:[concept]},sparks,skipped)
}
