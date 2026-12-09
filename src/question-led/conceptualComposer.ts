import type {Pack} from '../pedagogy.js'
import type {PracticeId} from '../thinking-practices.js'
import {decide} from '../inquiry.js'
import {reviewedConcept,normalizeQuestion} from './reviewedConcept.js'
import {validateFacilitationQuestion,selectFacilitation} from '../facilitation.js'
type Candidate={prompt:string;practice:PracticeId;conceptId:string;offeringId:string;source:string;version:string}
export function composeConceptualQuestions(words:string,response:string,pack:Pack,willing=true):Candidate[]{
 if(!willing||response.trim())return [] // Responsive composition requires separate validation.
 const safety=decide({text:words,ageBand:'6-9',readiness:'concrete',hazard:'unknown'})
 if(['safety','wait','reflect','toddler'].includes(safety.invitation.id))return []
 const conceptId=reviewedConcept(words,'6-9',pack)
 if(!conceptId)return []
 const matches=pack.offerings.filter(o=>o.status==='approved'&&o.band==='6-9'&&o.conceptId===conceptId&&o.source.trim()&&o.terms.some(t=>normalizeQuestion(t)===normalizeQuestion(words)))
 if(matches.length!==1)return []
 const o=matches[0]
 // Narrow noun/topic labels only; never interpolate arbitrary child text or assert facts.
 const topic=o.terms.find(t=>normalizeQuestion(t)===normalizeQuestion(words))?.trim().toLowerCase()
 if(!topic||! /^[a-z]+(?: [a-z]+){0,3}$/.test(topic)||/\b(why|how|what|when|where|who|can|does|do|is|are|fly|together)\b/.test(topic))return []
 const candidates: [PracticeId,string][]=[
 ['LTP-03',`What do you wonder about ${topic}?`],
 ['LTP-05',`What does ${topic} remind you of?`],
 ['LTP-07',`How could we find out more about ${topic}?`]
 ]
 return candidates.filter(([,prompt])=>validateFacilitationQuestion({prompt,anchor:'puzzle',reason:'Reviewed concept topic'})).map(([practice,prompt])=>({prompt,practice,conceptId,offeringId:o.id,source:o.source,version:pack.version}))
}
