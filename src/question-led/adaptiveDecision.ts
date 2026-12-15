import { contextualJoy } from './contextualJoy.js'
import type { JoyContext } from '../joy.js'
import { interpretEncounter } from './encounterContext.js'
import type { EncounterContext } from './encounterContext.js'
import { responseResources } from './responseResources.js'
import { releasedBridge } from './conceptualDepth.js'
import { confirmedContinuity } from './continuityContext.js'
import type { RecalledMoment } from './continuityContext.js'
import { releasedDiscovery } from './representationDiscovery.js'
import { decide, reproductiveInquiry } from '../inquiry.js'
import type { InquiryContext } from '../inquiry.js'
import type { Pack } from '../pedagogy.js'
import { trustedKnowledge } from './trustedKnowledge.js'
import { understandingCompass } from './understandingCompass.js'
import type { Evidence } from './understandingCompass.js'

export function adaptiveDecision(input:{context:InquiryContext; question:string; willing:boolean; explorationChoice?:'explore'|'explain'|'unsure'; evidence:readonly Evidence[]; continuity?:{moments:readonly RecalledMoment[];selectedIds:readonly string[];parentConfirmed:boolean}; familiarity?:{conceptIds:readonly string[];parentConfirmed:boolean}; verified:Pack|null|undefined; parentReproductiveChoice?:'preview'|'deeper'|'revisit'; encounter?:EncounterContext; joy?:Omit<JoyContext,'conceptId'|'inquiry'>}) {
 const encounter=input.encounter?interpretEncounter(input.encounter):undefined
 const decision=decide({...input.context,safetyContext:[input.context.safetyContext,input.question,...(input.encounter?.observations.map(o=>o.text)??[])].filter(Boolean).join(' ')})
 if(decision.invitation.id==='safety') return {kind:'safety' as const,message:decision.invitation.prompt}
 if(encounter?.intervention==='pause'||!input.willing||input.explorationChoice==='unsure'||decision.invitation.id==='wait') return {kind:'pause' as const,message:'Keep this wonder for another time.'}
 if(['reflect','toddler'].includes(decision.invitation.id)) return {kind:'existing' as const,message:decision.invitation.prompt}
 if(reproductiveInquiry([input.context.text,input.question,input.context.safetyContext,...(input.encounter?.observations.map(o=>o.text)??[])].filter(Boolean).join(' '))) {
  if(input.parentReproductiveChoice==='revisit') return {kind:'pause' as const,message:'You can return to this question together later.'}
  return {kind:'reproductive-preview' as const,message:'A natural question about bodies or life. Preview a factual explanation privately, choose only the detail needed, or revisit later. Do not ask for personal intimate details.',knowledge:(input.parentReproductiveChoice==='preview'||input.parentReproductiveChoice==='deeper')?trustedKnowledge(input.question,input.verified,true,{band:input.context.ageBand,depth:input.parentReproductiveChoice==='deeper'?'relationships':'meaning'}):undefined}
 }
 if(encounter?.intervention==='listen') return {kind:'existing' as const,message:'Give your child space to express what they notice, without requiring an answer.'}
 if(encounter?.intervention==='clarify') return {kind:'existing' as const,message:'Would your child prefer an explanation, a demonstration, a useful word, or time to think?'}
 const resources=responseResources(input.question,input.context.ageBand,input.verified,input.willing,encounter?.evidence.map(o=>o.text)??[])
 const joy=input.joy&&(!encounter||encounter.intervention==='question'||encounter.intervention==='demonstration')?contextualJoy(input.question,input.verified,{...input.joy,inquiry:input.context,directAnswer:input.joy.directAnswer||input.context.intent==='explain'||input.explorationChoice==='explain'}):null
 if(joy) resources.storyAndHumour=[joy.id]
 const evidence=understandingCompass(input.evidence,true)
 const bridge=input.familiarity?.parentConfirmed?releasedBridge(input.question,input.context.ageBand,input.familiarity.conceptIds,input.verified,input.willing):undefined
 const continuity=input.continuity?confirmedContinuity({...input.continuity,willing:input.willing}):[]
 if(encounter?.intervention==='vocabulary') return {kind:'existing' as const,message:resources.vocabulary?.length?'Offer a useful reviewed word if your child wants it; do not assume a conceptual gap.':'No reviewed vocabulary is available here yet.',resources,evidence,continuity,bridge}
 if(encounter?.intervention==='demonstration') return {...releasedDiscovery(input.question,input.verified,true,input.context.ageBand),evidence,continuity,bridge,resources}
 if(encounter?.intervention==='question') return {kind:'existing' as const,message:decision.invitation.prompt,evidence,continuity,bridge,resources}
 if(encounter?.intervention!=='explanation' && input.explorationChoice==='explore') return {...releasedDiscovery(input.question,input.verified,true,input.context.ageBand),evidence,continuity,bridge,resources}
 if(encounter?.intervention==='explanation' || input.context.intent==='explain' || input.explorationChoice==='explain') {
  const knowledge=trustedKnowledge(input.question,input.verified,true)
  return knowledge.kind==='answer'?{kind:'explain' as const,knowledge,evidence,continuity,bridge,resources}:{kind:'gap' as const,message:'No unique reviewed explanation is available. It is fine to find out together.',evidence,continuity,bridge,resources}
 }
 return {kind:'existing' as const,message:decision.invitation.prompt,evidence,continuity,bridge,resources}
}
