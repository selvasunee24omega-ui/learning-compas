// Synthetic policy: record kinds are not sufficient to authorize sensitive payloads.
export const engineKinds={
 inquiry:['encounter','question','understanding','readiness'],
 thinking:['question','understanding','readiness'],
 understanding:['question','understanding','readiness'],
 vocabulary:['vocabulary','question'],
 expression:['expression','interest','encounter'],
 innerCompass:['reflection'],
 resource:['question','interest','understanding'],
 timeline:['timeline'],
 journey:['encounter','understanding','expression']
} as const
export type Engine=keyof typeof engineKinds
export type ContextSummary={familyId:string;childId:string;kind:string;conceptIds:readonly string[]}
export function projectEngineContext(engine:Engine,scope:{familyId:string;childId:string},summaries:readonly ContextSummary[]){
 if(!Object.prototype.hasOwnProperty.call(engineKinds,engine)||!scope.familyId||!scope.childId)throw Error('Invalid context')
 if(summaries.some(s=>s.familyId!==scope.familyId||s.childId!==scope.childId))throw Error('Context mismatch')
 const allowed:readonly string[]=engineKinds[engine]
 return summaries.filter(s=>allowed.includes(s.kind)).map(s=>({kind:s.kind,conceptIds:[...s.conceptIds]}))
}
// Only reviewed, non-sensitive concept identifiers may enter this adapter.
// Raw notes, reflections, images, identifiers and provider prompts require separate reviewed adapters.
