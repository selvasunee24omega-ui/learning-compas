import {discoveryPlan,stageDiscovery} from './resource-discovery.js'
import type {DiscoveryConcept,DiscoverySource,DiscoveryCandidate} from './resource-discovery.js'
import {consolidateCandidates} from './resource-identity.js'
import type {ResourceIdentity} from './resource-identity.js'
import {cachedCandidates} from './resource-cache.js'
import type {CacheEntry} from './resource-cache.js'
// Research-only composition; inputs are trusted catalog configuration and synthetic/external candidates.
// No network, persistence, editorial approval or release projection.
export function intakeResources(input:{conceptId:string;locale:string;concepts:readonly DiscoveryConcept[];sources:readonly DiscoverySource[];items:readonly (DiscoveryCandidate&ResourceIdentity)[];cache:readonly CacheEntry[];policyVersion:string;now:number}){
 const plan=discoveryPlan(input.conceptId,input.concepts,input.sources,input.locale)
 const cached=plan.map(p=>({host:p.host,ids:cachedCandidates(input.cache,{conceptId:p.conceptId,host:p.host,locale:input.locale,policyVersion:input.policyVersion},input.now,true)}))
 const staged=stageDiscovery(plan,input.items)
 const identities=consolidateCandidates(staged.flatMap(s=>{
  const matching=input.items.filter(i=>i.conceptId===s.conceptId&&i.sourceHost===s.sourceHost&&i.language==='en'&&i.url===s.url&&i.sourceUrl===s.url)
  if(matching.length!==1)return []
  const i=matching[0]
  return [{workId:i.workId,editionId:i.editionId,assetId:i.assetId,sourceUrl:i.sourceUrl,revision:i.revision,conceptIds:[s.conceptId]}]
 }))
 return {plan,cached,staged,identities,runtimeEligible:false as const}
}
