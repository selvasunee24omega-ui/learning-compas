export type DiscoveryRepresentation = {
 id:string; conceptId:string; question:string; representation:string; prerequisite:string;
 modelLimit:string; invitation:string; source:string; status:'draft'|'reviewed'; safe:boolean
}
const norm=(s:string)=>s.trim().toLowerCase().replace(/[?!.]+$/,'').replace(/\s+/g,' ')
function validSource(s:string) {try {const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}}
 // Only pass records from an authenticated editorial release, never candidate files.
export function representationDiscovery(question:string, released:readonly DiscoveryRepresentation[]|undefined,willing:boolean) {
 if(!willing) return {kind:'pause' as const}
 const matches=(released??[]).filter(r=>r.status==='reviewed'&&r.safe===true&&norm(r.question)===norm(question)&&[r.id,r.conceptId,r.representation,r.prerequisite,r.modelLimit,r.invitation].every(s=>s.trim())&&validSource(r.source))
 if(matches.length!==1) return {kind:'gap' as const,message:'No unique reviewed representation is available. Offer to find out together or share an explanation if requested.'}
 const {representation,prerequisite,modelLimit,invitation,source,id}=matches[0]
 return {kind:'discover' as const,representation,prerequisite,modelLimit,invitation,source,id}
}
