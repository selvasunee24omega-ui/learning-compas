import type { Pack } from './pedagogy.js'
import { sharedResources } from './pedagogy.js'
import { selectFacilitation, validateFacilitationQuestion } from './facilitation.js'
// Reviewed-style authored candidates, pending editorial acceptance. Never infer a child's belief.
export type ContextualQuestion={prompt:string;purpose:string}
const quality=(questions:readonly ContextualQuestion[])=>questions.filter(q=>validateFacilitationQuestion({prompt:q.prompt,anchor:'puzzle',reason:q.purpose})).slice(0,3)
const topics=[
 {match:/\bdragonfl(?:y|ies)\b/i,focus:/\b(egg|eggs|summer|heat|water|layers?)\b/i,questions:[
 {prompt:'What might happen to the water inside an egg on a hot day?',purpose:'Mechanism'},
 {prompt:'What might help an egg keep its water?',purpose:'Possibilities'},
 {prompt:'How could we find out what surrounds a dragonfly egg?',purpose:'Evidence'}]},
 {match:/\b(hydrogen|helium|fusion|atoms?)\b/i,focus:/\b(hydrogen|helium|fusion|atoms?)\b/i,questions:[
 {prompt:'What would you look for in a model of a hydrogen atom?',purpose:'Observation'},
 {prompt:'How might we compare hydrogen and helium nuclei?',purpose:'Comparison'},
 {prompt:'What might an atom model leave out?',purpose:'Model limits'}]},
 {match:/\b(dosas?|chapatis?|pieces?|portions?)\b/i,focus:/\b(share|sharing|equal|divide|each)\b/i,questions:[
 {prompt:'How could we share the portions so everyone gets the same amount?',purpose:'Problem solving'},
 {prompt:'How could we check whether the portions are equal?',purpose:'Evidence'},
 {prompt:'What other way could we share the food?',purpose:'Alternatives'}]},
 {match:/\b(fair|unfair|fairness|left out|taking turns)\b/i,focus:/\b(fair|unfair|fairness|left out|taking turns)\b/i,questions:[
 {prompt:'What might each person want in this situation?',purpose:'Perspective'},
 {prompt:'What different ways could the people decide together?',purpose:'Alternatives'},
 {prompt:'How could we find out what each person thinks is fair?',purpose:'Evidence'}]}
] as const
export function contextualQuestions(words:string,response:string):readonly ContextualQuestion[]{
 const reply=response.trim()
 const decision=selectFacilitation({response:reply,narrative:words,eveningSky:false,used:new Set(),refine:false})
 if(reply&&(decision.kind==='pause'||decision.kind==='explain'||decision.kind==='observe'))return []
 // Prioritize the actual layer hypothesis rather than merely reordering generic candidates.
 if(/\bdragonfl(?:y|ies)\b/i.test(words)&&/\blayers?\b/i.test(reply))return quality([
  {prompt:'How could we find out how many layers a dragonfly egg has?',purpose:'Evidence'},
  {prompt:'What do you think those layers might do?',purpose:'Mechanism'},
  {prompt:'What might we see if we could look closely at the egg?',purpose:'Prediction'}
 ])
 const topic=topics.find(t=>t.match.test(words)&&t.focus.test(words))
 if(!topic)return []
 // An unrelated reply is a reason to listen, not to continue the authored path.
 if(reply&&!topic.focus.test(reply)&&!topic.match.test(reply))return []
 if(reply&&/\b(i think|maybe|perhaps|because)\b/i.test(reply))return quality([...topic.questions.filter(q=>q.purpose==='Evidence'),...topic.questions.filter(q=>q.purpose!=='Evidence')])
 return quality(topic.questions)
}

export function reviewedContextualQuestions(words:string,response:string,matches:Parameters<typeof sharedResources>[0],pack:Pack):readonly ContextualQuestion[]{
 const decision=selectFacilitation({response,narrative:words,eveningSky:false,used:new Set(),refine:false})
 if(response.trim()&&(decision.kind==='pause'||decision.kind==='explain'||decision.kind==='observe'))return []
 // Do not carry original resource prompts into an unrecognized new topic.
 if(response.trim()&&!matches.some(({offering})=>offering.terms.some(term=>response.toLowerCase().includes(term.toLowerCase()))))return []
 const resources=['read','look','listen','online','experiment','creative','project','field','math'] as const
 const candidates=resources.flatMap(kind=>sharedResources(matches,pack,kind)).flatMap(r=>[
  r.detail?.discovery?.question,r.detail?.guidance?.deeper,r.detail?.followUp
 ]).filter((q):q is string=>typeof q==='string'&&validateFacilitationQuestion({prompt:q,anchor:'puzzle',reason:'Reviewed concept resource'}))
 return [...new Set(candidates)].map(prompt=>({prompt,purpose:'Explore the concept'}))
}

// Resource-linked questions are not standalone conceptual questions. The caller must
// present them only with the selected resource and its existing guidance/safety context.
export type ResourceInquiryQuestion=ContextualQuestion & {resourceId:string;stage:'before'|'during'|'after'|'deeper'|'followUp';practice?:string}
export function reviewedResourceQuestions(matches:Parameters<typeof sharedResources>[0],pack:Pack,resourceId:string):readonly ResourceInquiryQuestion[]{
 const kinds=['read','look','listen','online','experiment','creative','project','field','math'] as const
 const eligible=kinds.flatMap(kind=>sharedResources(matches,pack,kind)).filter(r=>r.id===resourceId)
 if(eligible.length!==1)return []
 const r=eligible[0],g=r.detail?.guidance
 const fields=[['before',g?.before],['during',g?.during],['after',g?.after],['deeper',g?.deeper],['followUp',r.detail?.followUp]] as const
 const seen=new Set<string>()
 return fields.flatMap(([stage,prompt])=>{
  if(typeof prompt!=='string'||seen.has(prompt)||!validateFacilitationQuestion({prompt,anchor:'puzzle',reason:'Reviewed resource guidance'}))return []
  seen.add(prompt)
  return [{prompt,purpose:'Explore with this resource',resourceId,stage,practice:g?.practice}]
 })
}
