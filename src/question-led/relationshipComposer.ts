import type {Pack} from '../pedagogy.js'
import type {PracticeId} from '../thinking-practices.js'
import {reviewedConcept,normalizeQuestion} from './reviewedConcept.js'
import {decide} from '../inquiry.js'
import {validateFacilitationQuestion} from '../facilitation.js'
// Experimental contract: relationship records must be independently authenticated
// by the caller. Never treat draft matrix edges as reviewed runtime knowledge.
export type InquiryRelationship={id:string;conceptId:string;band:'6-9';terms:readonly string[];source:string;status:'draft'|'approved';subject:string;factor:string;outcome:string;kind:'influence'|'comparison'}
export function composeRelationshipQuestions(words:string,pack:Pack,relationships:readonly InquiryRelationship[],willing:boolean){
 if(!willing||['safety','wait','reflect','toddler'].includes(decide({text:words,ageBand:'6-9',readiness:'concrete',hazard:'unknown'}).invitation.id))return []
 const conceptId=reviewedConcept(words,'6-9',pack)
 if(!conceptId)return []
 const safePhrase=(s:string)=>/^[a-z]+(?: [a-z]+){0,5}$/.test(s)
 return relationships.filter(r=>r.status==='approved'&&r.band==='6-9'&&r.conceptId===conceptId&&r.source.trim()&&r.terms.some(t=>normalizeQuestion(t)===normalizeQuestion(words))&&[r.subject,r.factor,r.outcome].every(safePhrase)).flatMap(r=>{
 const prompts:[PracticeId,string][] = r.kind==='influence' ? [
 ['LTP-06',`How might ${r.factor} affect ${r.outcome}?`],
 ['LTP-07',`How could we find out whether ${r.factor} affects ${r.outcome}?`]
 ] : [['LTP-05',`How might we compare ${r.factor} with ${r.outcome}?`]]
 return prompts.filter(([,prompt])=>validateFacilitationQuestion({prompt,anchor:'puzzle',reason:'Reviewed relationship'})).map(([practice,prompt])=>({prompt,practice,conceptId,relationshipId:r.id,source:r.source,version:pack.version}))
 })
}
