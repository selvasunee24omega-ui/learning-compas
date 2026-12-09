import type { Claim, ClaimRevision } from './question-led/epistemicIntegrity.js'
import type { JoyDetail } from './joy.js'
import type { ExperienceGuidance } from './thinking-practices.js'
import {decide} from './inquiry.js'
import type {AgeBand,InquiryContext,Intent} from './inquiry.js'
type Band = Exclude<AgeBand,'unknown'>
type Depth = 'meaning'|'representation'|'relationships'|'procedure'|'reasoning'|'transfer'|'discernment'
export type Offering = {id:string; conceptId:string; band:Band; provision:'foundation'|'discovery'; depth:Depth; target:string; terms:readonly string[]; status:'draft'|'approved'; source:string; resourceId?:string; resourceIds?:readonly string[]}
export const resourceKinds = ['read','look','listen','online','experiment','creative','project','field','math'] as const
export type ResourceKind = typeof resourceKinds[number]
export const libraryMedia=['living-book','picture-book','biography','poetry-literature','scientific-source','documentary','music','visual-art','oral-tradition','museum-archive'] as const
export type LibraryDetail={medium:typeof libraryMedia[number];creator:string;identifier:string;culturalContext:string;purpose:string;readiness:string;accessRoute:string;availabilityChecked:string;permittedUse:string;accessibleAlternative:string;introduction:string}
export type ResourceDetail = {
  conceptualDepth?: import('./question-led/conceptualDepth.js').Depth;
  knowledgeMode?: 'stable' | 'current-affairs';
  library?:LibraryDetail;
  claims?:readonly Claim[];
  conceptualBridge?: {id:string;target:string;familiarSource:string;sharedRelationship:string;limitation:string;source:string};
  claimRevisions?:readonly ClaimRevision[];
  discovery?: {question:string; representation:string; prerequisite:string; modelLimit:string; invitation:string; source:string};
  joy?:JoyDetail;
  minutes:number; materials:readonly string[]; facilitation:string; safety:string;
  guidance?:ExperienceGuidance; nextIds?:readonly string[]; livingBook?:boolean; knowledge?:string;
  connections?:readonly string[];
  curriculum?:readonly {pathway:string; connection:string; source:string}[]; followUp?:string; entry:'any-suitable-stage'|'later-only'
}
export type Resource = {kind?:ResourceKind; detail?:ResourceDetail; source?:string; href?:string; id:string; title:string; language:string; bands:readonly Band[]; status:'draft'|'approved'; rights:'original'|'link-only'|'unknown'; safe:boolean; instruction:string}
export type Pack = {version:string; offerings:readonly Offering[]; resources:readonly Resource[]}
// Editorial candidate only; draft records cannot pass retrieve/sharedResources approval gates.
export const dragonflyDraft:Pack={version:'dragonfly-draft-1',offerings:[
{id:'dragonfly:egg:6-9',conceptId:'dragonfly:egg-water',band:'6-9',provision:'discovery',depth:'relationships',target:'Distinguish an egg covering hypothesis from evidence about water exchange.',terms:['dragonfly','dragonfly egg'],status:'draft',source:'https://pubmed.ncbi.nlm.nih.gov/18407305/',resourceIds:['dragonfly:water-model','dragonfly:school-story','dragonfly:movement']}
],resources:[
{id:'dragonfly:water-model',kind:'experiment',title:'Where did the water go?',language:'en',bands:['6-9'],status:'draft',rights:'original',safe:true,source:'Original model; scientific context https://pubmed.ncbi.nlm.nih.gov/18407305/',instruction:'An adult compares equal amounts of water in two identical dishes, one loosely covered.',detail:{minutes:10,materials:['Two identical shallow dishes','Water','Transparent lid'],facilitation:'Invite a prediction and compare water levels later.',safety:'Adult handles materials; keep away from children and pets; no heat or live eggs.',entry:'any-suitable-stage',guidance:{before:'What might happen to the water?',during:'What difference do you notice?',after:'What does this model not tell us about an egg?',deeper:'How could we check whether the difference happens again?'}}},
{id:'dragonfly:school-story',kind:'read',title:'Four wings, four permission slips?',language:'en',bands:['6-9'],status:'draft',rights:'original',safe:true,source:'Original Compass fiction',instruction:'Imagine a dragonfly visiting school and invent the ending together.',detail:{minutes:5,materials:[],facilitation:'A dragonfly asks whether four wings need four permission slips. What happens next?',safety:'Clearly distinguish fiction from animal biology.',entry:'any-suitable-stage'}},
{id:'dragonfly:movement',kind:'creative',title:'A dragonfly in sound and movement',language:'en',bands:['6-9'],status:'draft',rights:'original',safe:true,source:'Original Compass expression invitation',instruction:'Choose a sound pattern, drawing or dance to express imagined dragonfly flight.',detail:{minutes:5,materials:[],facilitation:'How might you express hovering and darting through music or Bharatanatyam?',safety:'Use a clear space and comfortable movements; participation optional.',entry:'any-suitable-stage'}}
]}
export const pilotPack:Pack = {version:'draft-0.2',offerings:[
{id:'pilot:equal-groups:6-9',conceptId:'math:N41',band:'6-9',provision:'foundation',depth:'representation',target:'Represent equal groups with a drawing.',terms:['equal groups','multiplication'],status:'draft',source:'Compass mathematics inventory N41',resourceId:'pilot:draw-groups'},
{id:'pilot:fractions:6-9',conceptId:'math:N64',band:'6-9',provision:'foundation',depth:'relationships',target:'Compare halves and quarters of the same whole.',terms:['half','halves','quarter','quarters','fraction'],status:'draft',source:'Compass mathematics inventory N64'},
{id:'pilot:birds:6-9',conceptId:'pilot:bird-flocks',band:'6-9',provision:'discovery',depth:'reasoning',target:'Notice how birds move relative to one another.',terms:['birds','flock'],status:'draft',source:'Original Compass pilot candidate'}
],resources:[{id:'pilot:draw-groups',title:'Draw equal groups',language:'en',bands:['6-9'],status:'draft',rights:'original',safe:true,instruction:'Invite a drawing of equal groups if the child wishes.'}]}
const variants:Record<Band,string> = {
'0-3':'Follow your child’s gaze or gesture while staying beside them. No answer is needed.',
'3-6':'Notice one detail together. A gesture or a few words are enough.',
'6-9':'Notice one detail together and welcome your child’s own description.',
'9-12':'Notice a detail and consider how it relates to something familiar.',
'12-15':'Notice a detail and consider what it might suggest, without needing a conclusion.',
'15-18':'Choose a detail worth investigating and distinguish observation from interpretation.'
}
export function classify(text:string):Intent {
 if (/^(why|how|what makes)\b/i.test(text.trim())) return 'reason'
 if (/\b(compare|difference|similarity|alike)\b/i.test(text)) return 'compare'
 return 'observe'
}
export function retrieve(ctx:InquiryContext,pack:Pack,language='en',conceptId?:string, options: { toolkit?: boolean } = {}) {
 if(['safety','wait','reflect','toddler'].includes(decide(ctx).invitation.id))return []
 if(ctx.ageBand==='unknown'||(!options.toolkit && ctx.readiness==='unknown')||ctx.ageBand==='0-3')return []
 const words=ctx.text.toLowerCase().match(/[a-z]+/g)?.join(' ')??''
 return pack.offerings.filter(o=>o.status==='approved'&&o.band===ctx.ageBand&&(o.conceptId==='gic-001:seasonal-daylight' ? o.conceptId===conceptId : o.terms.some(t=>(' '+words+' ').includes(' '+t.toLowerCase()+' ')))&&(options.toolkit||ctx.readiness==='abstract'||['meaning','representation','relationships','procedure'].includes(o.depth))).sort((a,b)=>a.id.localeCompare(b.id)).slice(0,options.toolkit ? undefined : 2).map(o=>({offering:o,resource:pack.resources.find(r=>r.id===o.resourceId&&r.status==='approved'&&r.safe===true&&r.rights==='original'&&r.language===language&&r.bands.includes(o.band))}))
}
export function enrich(ctx:InquiryContext,pack:Pack=pilotPack,language='en',conceptId?:string){
 const initial=decide(ctx)
 const blocked=['safety','wait','reflect','toddler'].includes(initial.invitation.id)
 const intent=blocked?initial.invitation.intent:ctx.intent??(ctx.parentNoticing && !ctx.text.trim() ? 'observe' : classify(ctx.text))
 const decision=blocked?initial:decide({...ctx,intent})
 const matches=blocked?[]:retrieve(ctx,pack,language,conceptId)
 const invitation=decision.invitation.id==='observe'&&ctx.ageBand!=='unknown'&&(ctx.readiness==='abstract'||ctx.ageBand==='3-6'||ctx.ageBand==='6-9')?{...decision.invitation,prompt:variants[ctx.ageBand]}:decision.invitation
 return {...decision,invitation,classifiedIntent:intent,contentVersion:pack.version,matches,dimension:decision.invitation.id==='reflect'?'self':['evidence','listen'].includes(decision.invitation.id)?'thinking':'world'}
}

export function recentLibraryAccess(checked: string, today: string): boolean {
 const parse = (value:string) => {
   const time = Date.parse(value + 'T00:00:00Z')
   return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(time) && new Date(time).toISOString().slice(0,10) === value ? time : NaN
 }
 const age = (parse(today) - parse(checked)) / 86400000
 return age >= 0 && age <= 180
}

export function sharedResources(matches: ReturnType<typeof retrieve>, pack: Pack, kind: ResourceKind, language = 'en', today = new Date().toISOString().slice(0,10)) {
 const allowed = new Map<string, Band>()
 for (const {offering} of matches) {
   for (const id of offering.resourceIds ?? (offering.resourceId ? [offering.resourceId] : [])) allowed.set(id, offering.band)
 }
 return pack.resources.filter(resource => {
   const band = allowed.get(resource.id)
   if (!band || resource.kind !== kind || resource.status !== 'approved' || resource.safe !== true
       || !resource.source?.trim() || resource.language !== language || !resource.bands.includes(band)) return false
   if (resource.detail?.library && !recentLibraryAccess(resource.detail.library.availabilityChecked,today)) return false
   if (!resource.href) return resource.rights === 'original' && ['experiment','creative','project','read','look','listen','field','math'].includes(kind)
   if (!['original','link-only'].includes(resource.rights)) return false
   try {
     const url = new URL(resource.href)
     return url.protocol === 'https:' && !url.username && !url.password
   } catch { return false }
 })
}
