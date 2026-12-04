import type {ReleaseIndex,IndexEntry} from './releaseIndex.js'
export type Channel='exact'|'jaccard'|'bm25'|'graph'|'vector'
export type RankedChannel={channel:Channel;releaseVersion:string;locale:string;entries:readonly Pick<IndexEntry,'conceptId'|'resourceId'|'band'>[]}
const key=(e:Pick<IndexEntry,'conceptId'|'resourceId'|'band'>)=>JSON.stringify([e.conceptId,e.resourceId,e.band])
// Research candidate ranking only; no authorization to answer.
export function fuseRanks(index:ReleaseIndex,channels:readonly RankedChannel[],band:string,k=5,constant=60){
 if(!Number.isInteger(k)||k<1||!Number.isFinite(constant)||constant<=0)return []
 const allowed=new Map(index.entries.filter(e=>e.band===band).map(e=>[key(e),e]))
 const result=new Map<string,{entry:IndexEntry;score:number;contributions:{channel:Channel;rank:number}[]}>()
 const seenChannels=new Set<Channel>()
 for(const c of channels){
 if(c.releaseVersion!==index.version||c.locale!==index.locale||!['exact','jaccard','bm25','graph','vector'].includes(c.channel))continue
 if(seenChannels.has(c.channel))return []
 seenChannels.add(c.channel)
 const seen=new Set<string>();let rank=0
 for(const candidate of c.entries){
 const id=key(candidate),entry=allowed.get(id)
 if(!entry||seen.has(id))continue
 seen.add(id);rank++
 const row=result.get(id)??{entry,score:0,contributions:[]}
 row.score+=1/(constant+rank);row.contributions.push({channel:c.channel,rank});result.set(id,row)
 }
 }
 return [...result.values()].sort((a,b)=>b.score-a.score||key(a.entry).localeCompare(key(b.entry))).slice(0,Math.min(k,50))
}
