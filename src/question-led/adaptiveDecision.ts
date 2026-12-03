import { decide } from '../inquiry.js'
import type { InquiryContext } from '../inquiry.js'
import type { Pack } from '../pedagogy.js'
import { trustedKnowledge } from './trustedKnowledge.js'
import { understandingCompass } from './understandingCompass.js'
import type { Evidence } from './understandingCompass.js'

export function adaptiveDecision(input:{context:InquiryContext; question:string; willing:boolean; explorationChoice?:'explore'|'explain'|'unsure'; evidence:readonly Evidence[]; verified:Pack|null|undefined}) {
 const decision=decide({...input.context,safetyContext:[input.context.safetyContext,input.question].filter(Boolean).join(' ')})
 if(decision.invitation.id==='safety') return {kind:'safety' as const,message:decision.invitation.prompt}
 if(!input.willing||decision.invitation.id==='wait') return {kind:'pause' as const,message:'Keep this wonder for another time.'}
 if(['reflect','toddler'].includes(decision.invitation.id)) return {kind:'existing' as const,message:decision.invitation.prompt}
 const evidence=understandingCompass(input.evidence,true)
 if(input.explorationChoice==='explore') return {kind:'explore' as const,message:'Offer one reviewed representation or observation without revealing the conclusion. Invite a possible explanation, then follow the child’s thinking.',evidence}
 if(input.context.intent==='explain' && input.explorationChoice!=='explain') return {kind:'offer-choice' as const,message:'Would your child like to investigate using a representation, or hear an explanation?',evidence}
 if(input.context.intent==='explain' || input.explorationChoice==='explain') {
  const knowledge=trustedKnowledge(input.question,input.verified,true)
  return knowledge.kind==='answer'?{kind:'explain' as const,knowledge,evidence}:{kind:'gap' as const,message:'No unique reviewed explanation is available. It is fine to find out together.',evidence}
 }
 return {kind:'existing' as const,message:decision.invitation.prompt,evidence}
}
