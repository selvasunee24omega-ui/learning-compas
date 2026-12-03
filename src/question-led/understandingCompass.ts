export type EvidenceKind = 'question'|'hypothesis'|'observation'|'explanation'|'unclear'
export type Evidence = {words:string; kind:EvidenceKind; context?:string; support?:'independent'|'prompted'|'unknown'}
export function understandingCompass(evidence:readonly Evidence[], willing:boolean) {
 if(!willing) return {kind:'pause' as const}
 const recorded=evidence.filter(e=>e.words.trim()).map(e=>({...e}))
 if(!recorded.length) return {kind:'not-observed' as const, message:'No expression has been recorded. This does not tell us what your child understands.'}
 return {kind:'context-specific' as const, recorded, message:'These words are evidence of thinking in this moment, not proof of mastery. A hypothesis or question can remain open.'}
}
// Never infer a misconception or mastery from wording alone. A reviewed comparison
// with explicit context and human interpretation is a separate future operation.
