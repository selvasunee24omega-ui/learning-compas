// In-memory metadata fixture; no media, family data or release authority.
export type CacheEntry={conceptId:string;host:string;locale:'en';policyVersion:string;checkedAt:number;expiresAt:number;candidateIds:readonly string[]}
export function cachedCandidates(entries:readonly CacheEntry[],key:{conceptId:string;host:string;locale:string;policyVersion:string},now:number,accessApproved:boolean):readonly string[]|null{
 if(!accessApproved||key.locale!=='en'||!Number.isFinite(now))return null
 const matches=entries.filter(e=>e.conceptId===key.conceptId&&e.host===key.host&&e.locale===key.locale&&e.policyVersion===key.policyVersion)
 if(matches.length!==1)return null
 const e=matches[0]
 if(!Number.isFinite(e.checkedAt)||!Number.isFinite(e.expiresAt)||e.checkedAt>now||e.expiresAt<=now||e.expiresAt-e.checkedAt>86400000)return null
 return [...new Set(e.candidateIds.filter(id=>typeof id==='string'&&id.trim()))]
}
