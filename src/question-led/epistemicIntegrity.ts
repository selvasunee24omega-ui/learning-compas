export const claimKinds=['fact','model','hypothesis','proof','interpretation','contested','belief','experience','ethical-judgment','open-question'] as const
export type ClaimKind=typeof claimKinds[number]
export type Claim={id:string;kind:ClaimKind;text:string;scope:string;basis:string;source:string;version:string;limitation?:string;perspectives?:readonly {position:string;basis:string;source:string}[];supersedes?:string}
const nonempty=(x:unknown):x is string=>typeof x==='string'&&!!x.trim()
function https(x:unknown){if(!nonempty(x))return false;try{const u=new URL(x);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}}
export function validClaim(value:unknown):value is Claim{
 if(!value||typeof value!=='object')return false
 const c=value as Claim
 if(!claimKinds.includes(c.kind)||![c.id,c.text,c.scope,c.basis,c.version].every(nonempty)||!https(c.source))return false
 if(['model','hypothesis','proof','open-question'].includes(c.kind)&&!nonempty(c.limitation))return false
 if(c.supersedes!==undefined&&(!nonempty(c.supersedes)||c.supersedes===c.id))return false
 if(c.perspectives!==undefined&&(!Array.isArray(c.perspectives)||!c.perspectives.every(p=>p&&nonempty(p.position)&&nonempty(p.basis)&&https(p.source))))return false
 if(c.kind==='contested'&&(!c.perspectives||c.perspectives.length<2||new Set(c.perspectives.map(p=>p.position.trim())).size<2))return false
 return true
}
export function validClaims(value:unknown):value is readonly Claim[]{
 return Array.isArray(value)&&value.length>0&&value.every(validClaim)&&new Set(value.map(c=>c.id)).size===value.length
}
export const knowledgeGap={kind:'application-gap' as const,message:'We do not have a reviewed explanation here yet. That does not mean nobody knows the answer.'}

export type ClaimRevision={previousId:string;replacementId:string;reason:string;kind:'correction'|'new-evidence'|'clarification';source:string;date:string}
export function revisionHistory(claims:unknown,revisions:unknown){
 if(!validClaims(claims)||!Array.isArray(revisions))return {kind:'invalid' as const}
 const byId=new Map(claims.map(c=>[c.id,c]))
 const next=new Map<string,string>()
 for(const r of revisions as ClaimRevision[]){
  if(!r||!byId.has(r.previousId)||!byId.has(r.replacementId)||r.previousId===r.replacementId||next.has(r.previousId)||!nonempty(r.reason)||!['correction','new-evidence','clarification'].includes(r.kind)||!https(r.source)||!nonempty(r.date)||!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||!Number.isFinite(Date.parse(r.date))||byId.get(r.replacementId)?.supersedes!==r.previousId)return {kind:'invalid' as const}
  next.set(r.previousId,r.replacementId)
 }
 for(const c of claims){
  if(c.supersedes&&next.get(c.supersedes)!==c.id)return {kind:'invalid' as const}
  const seen=new Set<string>();let id:string|undefined=c.id
  while(id!==undefined){if(seen.has(id))return {kind:'invalid' as const};seen.add(id);id=next.get(id)}
 }
 return {kind:'valid' as const,active:claims.filter(c=>!next.has(c.id)),historical:claims.filter(c=>next.has(c.id)),revisions:revisions as readonly ClaimRevision[]}
}
