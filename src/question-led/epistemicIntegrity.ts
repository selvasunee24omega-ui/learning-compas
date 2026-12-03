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
