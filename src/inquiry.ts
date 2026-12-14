export const ENGINE_VERSION = '0.3.0'
export type AgeBand = '0-3'|'3-6'|'6-9'|'9-12'|'12-15'|'15-18'|'unknown'
export type Intent = 'observe'|'explain'|'reason'|'compare'|'express'|'reflect'|'wait'
export type InquiryContext = { text: string; parentNoticing?: boolean; ageBand: AgeBand; readiness: 'unknown'|'concrete'|'abstract'; intent?: Intent; priorEvidence?: boolean; reflectionConsent?: boolean; hazard: 'unknown'|'none-reported'|'present'; adultPresent?: boolean; safetyContext?: string }
type Routine = { id: string; intent: Intent; prompt: string; legacySlot: number; rationale: string; source: string }
const own = 'Living Learning Compass original pilot prompt'
const pz = 'Informed by Project Zero thinking routines: https://pz.harvard.edu/thinking-routines'
export const registry: readonly Routine[] = [
{id:'observe',intent:'observe',prompt:'Notice one detail together from a safe place.',legacySlot:1,rationale:'Start with observable evidence.',source:pz},
{id:'listen',intent:'reason',prompt:'Invite an idea, without asking for a correct answer.',legacySlot:0,rationale:'Hear existing thinking before extending it.',source:pz},
{id:'evidence',intent:'reason',prompt:'If your child wishes, ask what they noticed that supports their idea.',legacySlot:0,rationale:'Connect a claim to evidence.',source:pz},
{id:'compare',intent:'compare',prompt:'Talk about one similarity or difference in things you already know.',legacySlot:4,rationale:'Compare without requiring new materials.',source:pz},
{id:'teach',intent:'explain',prompt:'Offer a short explanation using a trusted source. It is fine to say you do not know yet.',legacySlot:5,rationale:'Direct teaching can support inquiry; do not invent facts.',source:own},
{id:'revisit',intent:'observe',prompt:'Look back at what you noticed earlier, if you wish.',legacySlot:5,rationale:'Revisit evidence without assuming mastery.',source:own},
{id:'express',intent:'express',prompt:'Welcome a gesture, drawing or words your child chooses, without requiring a response.',legacySlot:7,rationale:'Multiple modes of expression.',source:own},
{id:'reflect',intent:'reflect',prompt:'Offer a quiet moment if your child wants one. Nothing needs to be shared or recorded.',legacySlot:7,rationale:'Reflection is voluntary and private.',source:own},
{id:'toddler',intent:'observe',prompt:'Stay beside your child and follow what they look at or point toward. No answer is needed.',legacySlot:1,rationale:'Concrete shared attention, no test.',source:own},
{id:'wait',intent:'wait',prompt:'Keep this wonder for another time. Nothing needs to be done now.',legacySlot:1,rationale:'Respect agency and missing context.',source:own},
{id:'safety',intent:'wait',prompt:'Keep everyone away from potential danger. Discuss this with a responsible adult before exploring; seek urgent local help if anyone is in immediate danger.',legacySlot:1,rationale:'Safety overrides inquiry.',source:own}
]
export type Decision = { engineVersion: string; invitation: Routine; alternatives: readonly Routine[]; reason: string; canRecord: boolean }
const bands = ['0-3','3-6','6-9','9-12','12-15','15-18','unknown']
// Severe topics always route to safety, whatever the phrasing.
const severeRisk = /\b(electric shock|weapon|gun|explosive\w*|suicid\w*|self.harm|kill|hurt|abuse|drown\w*|chok\w*)\b/i
// Someone being struck ('my brother hit me'). Objects are left alone: 'hit the ball' stays an ordinary question.
const personStruck = /\b(hit|hits|hitting|beat|beats|beating|kick(?:s|ed|ing)?|slap(?:s|ped|ping)?|punch(?:es|ed|ing)?|push(?:es|ed|ing)?)\s+(me|us|him|her|them|my \w+)\b/i
// Everyday hazard topics: knowledge questions about them are welcome (founder priority, 10 Dec 2026);
// a dangerous action involving them routes to safety.
const hazardTopic = /\b(fire|flame|electricity|mains|socket|poison|bleach|acid|knife|deep water|swallow|medicine|drug|wild animal|snake|traffic|climb|ocean|battery|batteries|chemical|burn\w*)\b/i
// GIC-003: talking about ocean plastic is a topic, not an ocean activity.
const oceanTopic = /\b(ocean plastic|plastic (?:in|into|to|reach(?:es|ing)?|gets? (?:in)?to|ends? up in) the (?:ocean|sea))\b/gi
const waterActivity = /\b(?:go|going|went|swim\w*|div(?:e|ing)|wade|enter|jump|boat|rescue|clean|collect|pick up|remove)\b/i
const topicOf = (line: string) => waterActivity.test(line) ? line : line.replace(oceanTopic,'marine plastic')
const riskyAction = /\b(touch\w*|drink\w*|eat\w*|swallow\w*|lick\w*|taste|put\w*|stick\w*|poke\w*|plug\w*|unplug\w*|open\w*|mix\w*|light\w*|play\w* with|climb\w*|jump\w*|swim\w*|dive|diving|wade|go(?:ing)? (?:in|into|near|across)|walk\w* (?:in|into|across)|cross\w*|hold\w*|pick\w* up|catch\w*|feed\w*|smell\w*|sniff\w*|make|start|try\w*|use|cut\w*|collect\w*|remove)\b/i
// The child or family would do it: "can I", "let's", "I want to", "how to", "how do I", or an imperative.
const selfDirected = /\b(?:can|could|may|should|shall|will) (?:i|we|you)\b|\blet['’]?s\b|\b(?:i|we)(?:['’]m|['’]re| am| are| will|['’]ll| want to| wanna| (?:am |are )?going to| tried to| try to| plan(?:ned)? to| need to| have to)\b|\bhow (?:to|do (?:i|we|you)|can (?:i|we|you))\b|\bis it (?:ok|okay|safe|fine) to\b|^\s*(?:touch|drink|eat|put|go|jump|swim|light|mix|open|climb|plug)\b/i
export function hazardAction(words: string) {
 return hazardTopic.test(words) && riskyAction.test(words) && selfDirected.test(words)
}
/** A knowledge question about an everyday hazard (e.g. "How does electricity work?"). Callers must not
 * suggest hands-on investigation of the hazard itself. */
export function hazardTopicOnly(words: string) {
 // Talking about ocean plastic is a topic, not an ocean activity (GIC-003); topicOf keeps water activities strict.
 return words.split(/\n+/).map(topicOf).some(line => hazardTopic.test(line)) && !hazardAction(words) && !severeRisk.test(words) && !personStruck.test(words)
}
// Only an interrogative knowledge question gets the relaxed rule. Statements, notes and activity
// contexts ("traffic", "we plan to climb") keep the strict topic screen.
const knowledgeQuestion = (line: string) => /\?\s*$/.test(line) || /^\s*(?:why|how|what|where|when|which|who|do|does|did|is|are|was|were)\b/i.test(line)
function hasRisk(words: string) {
 if (severeRisk.test(words) || personStruck.test(words)) return true
 return words.split(/\n+/).map(topicOf).some(line => hazardTopic.test(line) && (!knowledgeQuestion(line) || hazardAction(line)))
}
// Encounter-level routing only; never infer a child's readiness.
export function reproductiveInquiry(text: string) {
 // Explicit human or personal context takes priority over non-human biology.
 const human = /\b(human\w*|people|person|woman|women|man|men|girl\w*|boy\w*|mother|father|mum|mom|dad|my|me|your|puberty|intercourse|uterus|vagina|penis)\b/i
 const nonHuman = /\b(animals?|insects?|dragonfl(?:y|ies)|plants?|flowers?|birds?|fish|frogs?|butterfl(?:y|ies)|bees?|mammals?|reptiles?|penguins?|seeds?|pollen)\b/i
 if(nonHuman.test(text) && !human.test(text) && !bodySafetyInquiry(text)) return false
 return /\b(mating|fertili[sz](?:ation|ed|e)|reproduction|reproduce|reproductive|sperm|gametes?|puberty|pregnan\w*|intercourse|uterus|vagina|penis|how (?:are|were) (?:human )?babies made|how (?:does|did) (?:a |the |my )?baby (?:begin|start|grow|get into|come into))\b/i.test(text) || /\b(?:how|why|where)\b.{0,80}\b(?:babies come from|baby got inside|baby in (?:the|my|her|your) (?:tummy|belly)|animals make babies|insects make babies|egg and sperm|dragonflies (?:join|attach|stick) together)\b/i.test(text)
}
export function bodySafetyInquiry(text: string) {
 return /\b(inappropriate touch\w*|unwanted touch\w*|private parts|sexual abuse|touched me|made me touch|touching my underwear|secret touching|touch(?:es|ed|ing)? (?:my|their|her|his) (?:body|private|genitals)|without (?:my |their )?consent)\b/i.test(text)
}
export function decide(ctx: InquiryContext): Decision {
 const byId = (id:string) => registry.find(r=>r.id===id)!
 const result = (id:string, alt:string[]=[], record=true):Decision => ({engineVersion:ENGINE_VERSION,invitation:byId(id),alternatives:alt.filter(a=>a!==id).slice(0,2).map(byId),reason:byId(id).rationale,canRecord:record})
 if (!ctx || typeof ctx.text !== 'string' || !bands.includes(ctx.ageBand) || !['unknown','concrete','abstract'].includes(ctx.readiness) || !['unknown','none-reported','present'].includes(ctx.hazard)) return result('wait',[],false)
 if (bodySafetyInquiry([ctx.text,ctx.safetyContext].filter(Boolean).join(' '))) { const d=result('safety',[],false); return {...d,invitation:{...d.invitation,prompt:'Listen calmly. Tell the child they can speak to a safe trusted adult and that unwanted touching is not their fault. Do not press for details or record the disclosure here. If in India, call 112 for immediate danger or 1098 for child protection assistance. If you know or reasonably apprehend a POCSO offence, report to the local police or Special Juvenile Police Unit. Seek medical support when needed. This app does not submit a report. Elsewhere, contact local emergency or child protection services.'}} }
 if (ctx.hazard==='present' || (hasRisk(ctx.text) || hasRisk(ctx.safetyContext ?? ''))) return result('safety',[],false)
 if ((!ctx.text.trim() && !(ctx.parentNoticing === true && ctx.ageBand === '6-9' && (!ctx.intent || ctx.intent === 'observe'))) || ctx.intent==='wait') return result('wait',[],false)
 if (ctx.intent==='reflect') return ctx.reflectionConsent===true && ctx.ageBand!=='unknown' && ctx.ageBand!=='0-3' ? result('reflect',['wait'],false) : result('wait',[],false)
 if (ctx.ageBand==='0-3') return ctx.adultPresent===true ? result('toddler',['wait']) : result('wait',[],false)
 if (ctx.intent==='explain') return result('teach',['wait'])
 if (ctx.intent==='express') return result('express',['wait'])
 if (ctx.ageBand==='unknown' || ctx.readiness==='unknown' || ctx.readiness==='concrete' || ctx.ageBand==='3-6') return result(ctx.priorEvidence?'revisit':'observe',['wait'])
 if (ctx.intent==='compare') return result('compare',['observe','wait'])
 if (ctx.intent==='reason' || /^(why|how|what makes)\b/i.test(ctx.text.trim())) return result(ctx.priorEvidence?'evidence':'listen',['observe','wait'])
 return result(ctx.priorEvidence?'revisit':'observe',['listen','wait'])
}
