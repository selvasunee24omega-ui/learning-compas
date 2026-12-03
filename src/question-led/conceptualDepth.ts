export const depths = ['experiential','descriptive','relational','mechanistic','formal','foundational'] as const
export type Depth = typeof depths[number]
export type Representation = {depth:Depth; text:string; source:string; status:'draft'|'reviewed'; bridges?:string[]}
export function selectDepth(request: {depth:Depth; willing:boolean; knownBridges?:readonly string[]}, representations:readonly Representation[]) {
 if(!request.willing) return {kind:'pause' as const}
 const matches=representations.filter(r=>r.depth===request.depth && r.status==='reviewed' && r.text.trim() && validSource(r.source))
 if(matches.length!==1) return {kind:'gap' as const, message:'No unique reviewed explanation at this depth yet. Keep the question open.'}
 const representation=matches[0]
 // Legacy bridge labels are not sufficient evidence of a suitable analogy.
 const bridge=undefined
 return {kind:'answer' as const, representation, bridge}
}

 // A bridge is optional and must be explicitly familiar, relevant and reviewed.
export type ConceptBridge = {id:string; target:string; familiarSource:string; sharedRelationship:string; limitation:string; source:string; status:'draft'|'reviewed'; safe:boolean}
export function selectBridge(target:string, familiar:readonly string[], bridges:readonly ConceptBridge[], willing:boolean) {
 if(!willing) return undefined
 const matches=bridges.filter(b=>b.target===target&&b.status==='reviewed'&&b.safe===true&&familiar.includes(b.familiarSource)&&[b.id,b.sharedRelationship,b.limitation].every(s=>s.trim())&&validSource(b.source))
 return matches.length===1?matches[0]:undefined
}
function validSource(source:string) {
 try {const u=new URL(source);return u.protocol==='https:'&&!u.username&&!u.password} catch {return false}
}
