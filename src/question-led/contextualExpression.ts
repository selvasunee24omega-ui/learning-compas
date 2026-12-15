import type {Pack} from '../pedagogy.js'
import {selectExpression,expressionRegistry} from '../expression.js'
import type {ExpressionRequest,ExpressionSpark} from '../expression.js'
import {reviewedConcept} from './reviewedConcept.js'
// Both inputs must originate from the authenticated release pipeline.
export function contextualExpression(question:string,pack:Pack|null|undefined,sparks:readonly ExpressionSpark[],request:Omit<ExpressionRequest,'contextTags'>,policy:{willing:boolean;safe:boolean;paused:boolean},skipped:readonly string[]=[]){
 if(!policy.willing||!policy.safe||policy.paused||request.declined||request.creating||!pack||!question.trim()) return null
 const concept=reviewedConcept(question,'6-9',pack)
 if(!concept) return null
 return selectExpression({...request,contextTags:[concept]},sparks,skipped)
}

// Discovery lists reviewed forms and material requirements, not activity instructions.
export function contextualExpressionOptions(question:string,pack:Pack|null|undefined,sparks:readonly ExpressionSpark[],policy:{willing:boolean;safe:boolean;paused:boolean}) {
 if(!policy.willing||!policy.safe||policy.paused||!pack||!question.trim()) return []
 const concept=reviewedConcept(question,'6-9',pack)
 if(!concept)return []
 return sparks.filter(s=>s.review==='approved'&&s.ageBand==='6-9'&&s.tags.includes(concept)&&expressionRegistry.some(f=>f.key===s.form)).map(s=>({id:s.id,form:s.form,label:expressionRegistry.find(f=>f.key===s.form)?.label??s.form,materials:s.materials}))
}
