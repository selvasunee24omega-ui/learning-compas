// Research-only candidate intake. No network access or release authority.
export type DiscoverySource={host:string;accessApproved:boolean;domains:readonly number[]}
export type DiscoveryConcept={id:string;domain:number;publicLabel:string}
export type DiscoveryCandidate={sourceHost:string;url:string;title:string;conceptId:string;language:string}
export function discoveryPlan(conceptId:string,concepts:readonly DiscoveryConcept[],sources:readonly DiscoverySource[],locale:string){
 if(locale!=='en')return []
 const matches=concepts.filter(c=>c.id===conceptId)
 if(matches.length!==1)return []
 const c=matches[0]
 if(!c.publicLabel.trim()||c.publicLabel.length>160)return []
 return sources.filter(s=>s.accessApproved===true&&s.domains.includes(c.domain)&&/^[a-z0-9.-]+$/.test(s.host)).map(s=>({host:s.host,conceptId:c.id,query:c.publicLabel}))
}
export function stageDiscovery(plan:readonly {host:string;conceptId:string}[],items:readonly DiscoveryCandidate[]){
 const seen=new Set<string>()
 const result:{conceptId:string;sourceHost:string;url:string;title:string;status:'candidate';runtimeEligible:false}[]=[]
 for(const item of items.slice(0,200)){
  if(item.language!=='en'||typeof item.title!=='string'||!item.title.trim()||item.title.length>300||!plan.some(p=>p.host===item.sourceHost&&p.conceptId===item.conceptId))continue
  try{
   const u=new URL(item.url)
   if(u.protocol!=='https:'||u.hostname!==item.sourceHost||u.username||u.password||u.port)continue
   u.hash=''
   const key=JSON.stringify([item.conceptId,u.href])
   if(seen.has(key))continue
   seen.add(key)
   result.push({conceptId:item.conceptId,sourceHost:item.sourceHost,url:u.href,title:item.title,status:'candidate',runtimeEligible:false})
  }catch{continue}
 }
 return result
}
