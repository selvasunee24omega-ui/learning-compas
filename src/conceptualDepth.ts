export const depths = ['experiential','descriptive','relational','mechanistic','formal','foundational'] as const
export type Depth = typeof depths[number]
export type Representation = {depth:Depth; text:string; source:string; status:'draft'|'reviewed'; bridges?:string[]}
export function selectDepth(request: {depth:Depth; willing:boolean; knownBridges?:readonly string[]}, representations:readonly Representation[]) {
 if(!request.willing) return {kind:'pause' as const}
 const matches=representations.filter(r=>r.depth===request.depth && r.status==='reviewed' && r.text.trim() && /^https:\/\//.test(r.source))
 if(matches.length!==1) return {kind:'gap' as const, message:'No unique reviewed explanation at this depth yet. Keep the question open.'}
 const representation=matches[0]
 const bridge=representation.bridges?.find(b=>!request.knownBridges?.includes(b))
 return {kind:'answer' as const, representation, bridge}
}
