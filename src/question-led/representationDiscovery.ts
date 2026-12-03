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

import type { Pack } from '../pedagogy.js'
export function releasedDiscovery(question:string, pack:Pack|null|undefined,willing:boolean) {
 const records:DiscoveryRepresentation[]=[]
 for(const r of pack?.resources??[]) {
  if(r.status!=='approved'||!r.safe||r.rights!=='original'||r.language!=='en'||!r.detail?.discovery) continue
  const concepts=new Set(pack!.offerings.filter(o=>o.status==='approved'&&r.bands.includes(o.band)&&(o.resourceIds??[]).includes(r.id)).map(o=>o.conceptId))
  if(concepts.size!==1) continue
  records.push({...r.detail.discovery,id:r.id,conceptId:[...concepts][0],status:'reviewed',safe:true})
 }
 return representationDiscovery(question,records,willing)
}
