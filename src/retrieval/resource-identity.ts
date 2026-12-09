// Draft metadata only. No media caching or permission inheritance.
export type ResourceIdentity={workId:string;editionId:string;assetId:string;sourceUrl:string;revision:string}
export type ResourceCandidate=ResourceIdentity&{conceptIds:readonly string[]}
export function identityKey(r:ResourceIdentity):string|null{
 if(![r.workId,r.editionId,r.assetId,r.revision].every(v=>typeof v==='string'&&v.trim().length>0))return null
 try{const u=new URL(r.sourceUrl);if(u.protocol!=='https:'||u.username||u.password)return null;u.hash='';return JSON.stringify([r.workId,r.editionId,r.assetId,u.href,r.revision])}catch{return null}
}
export function consolidateCandidates(rows:readonly ResourceCandidate[]){
 const map=new Map<string,ResourceCandidate&{runtimeEligible:false}>()
 for(const r of rows){
  const key=identityKey(r);if(!key)continue
  const old=map.get(key)
  const conceptIds=[...new Set([...(old?.conceptIds??[]),...r.conceptIds].filter(x=>typeof x==='string'&&x.trim()))].sort()
  map.set(key,{workId:r.workId,editionId:r.editionId,assetId:r.assetId,sourceUrl:r.sourceUrl,revision:r.revision,conceptIds,runtimeEligible:false})
 }
 return [...map.values()]
}
