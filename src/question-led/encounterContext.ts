export type EncounterObservation = {
 kind:'child-words'|'observed-action'|'parent-interpretation'
 text:string
}
export type EncounterContext = {
 question:string
 observations:readonly EncounterObservation[]
 preference?:'question'|'explanation'|'vocabulary'|'demonstration'|'listen'|'unsure'
 willingness:'yes'|'no'|'unknown'
}
export function interpretEncounter(input:EncounterContext){
 const question=input.question.trim()
 const observations=input.observations.filter(o=>o.text.trim()).map(o=>({kind:o.kind,text:o.text.trim()}))
 const evidence=observations.filter(o=>o.kind!=='parent-interpretation')
 const interpretations=observations.filter(o=>o.kind==='parent-interpretation')
 const intervention=input.willingness==='no'?'pause':input.preference===undefined?'response-first':input.willingness!=='yes'?'pause':input.preference==='unsure'?'clarify':input.preference
 return {question,evidence,interpretations,intervention,mastery:'not-inferred' as const,vocabularyGap:'not-inferred' as const}
}
