import { confirmedContinuity } from './continuityContext.js'
import type { RecalledMoment } from './continuityContext.js'
import { releasedDiscovery } from './representationDiscovery.js'
import { decide } from '../inquiry.js'
import type { InquiryContext } from '../inquiry.js'
import type { Pack } from '../pedagogy.js'
import { trustedKnowledge } from './trustedKnowledge.js'
import { understandingCompass } from './understandingCompass.js'
import type { Evidence } from './understandingCompass.js'

export function adaptiveDecision(input:{context:InquiryContext; question:string; willing:boolean; explorationChoice?:'explore'|'explain'|'unsure'; evidence:readonly Evidence[]; continuity?:{moments:readonly RecalledMoment[];selectedIds:readonly string[];parentConfirmed:boolean}; verified:Pack|null|undefined}) {
 const decision=decide({...input.context,safetyContext:[input.context.safetyContext,input.question].filter(Boolean).join(' ')})
 if(decision.invitation.id==='safety') return {kind:'safety' as const,message:decision.invitation.prompt}
 if(!input.willing||input.explorationChoice==='unsure'||decision.invitation.id==='wait') return {kind:'pause' as const,message:'Keep this wonder for another time.'}
 if(['reflect','toddler'].includes(decision.invitation.id)) return {kind:'existing' as const,message:decision.invitation.prompt}
 const evidence=understandingCompass(input.evidence,true)
 const continuity=input.continuity?confirmedContinuity({...input.continuity,willing:input.willing}):[]
 if(input.explorationChoice==='explore') return {...releasedDiscovery(input.question,input.verified,true),evidence,continuity}
 if(input.context.intent==='explain' || input.explorationChoice==='explain') {
  const knowledge=trustedKnowledge(input.question,input.verified,true)
  return knowledge.kind==='answer'?{kind:'explain' as const,knowledge,evidence,continuity}:{kind:'gap' as const,message:'No unique reviewed explanation is available. It is fine to find out together.',evidence,continuity}
 }
 return {kind:'existing' as const,message:decision.invitation.prompt,evidence,continuity}
}
