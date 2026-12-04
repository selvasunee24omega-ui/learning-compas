import type {ReleaseIndex} from './releaseIndex.js'
export type VectorRecord={conceptId:string;resourceId:string;band:string;values:readonly number[]}
export type VectorIndex={releaseVersion:string;locale:string;modelVersion:string;dimensions:number;records:readonly VectorRecord[]}
export type QueryVector={modelVersion:string;values:readonly number[]}
function unit(v:readonly number[],dimensions:number):number[]|null{
 if(v.length!==dimensions||!v.every(Number.isFinite))return null
 const norm=Math.hypot(...v)
 return Number.isFinite(norm)&&norm>0?v.map(x=>x/norm):null
}
// Offline research only. No model calls, journal ingestion or answer authorization.
export function rankVectors(release:ReleaseIndex,index:VectorIndex,query:QueryVector,band:string,k=5){
 if(index.releaseVersion!==release.version||index.locale!==release.locale||!index.modelVersion.trim()||index.modelVersion!==query.modelVersion||!Number.isInteger(index.dimensions)||index.dimensions<1||index.dimensions>4096||!Number.isInteger(k)||k<1)return []
 const q=unit(query.values,index.dimensions);if(!q)return []
 const results=[]
 const seen=new Set<string>()
 for(const record of index.records){
 if(record.band!==band)continue
 const entry=release.entries.find(e=>e.resourceId===record.resourceId&&e.conceptId===record.conceptId&&e.band===band)
 if(!entry)continue
 const key=JSON.stringify([record.conceptId,record.resourceId,band])
 if(seen.has(key))return []
 seen.add(key)
 const v=unit(record.values,index.dimensions);if(!v)continue
 const score=Math.max(-1,Math.min(1,v.reduce((s,x,i)=>s+x*q[i],0)))
 results.push({entry,score})
 }
 return results.sort((a,b)=>b.score-a.score||a.entry.resourceId.localeCompare(b.entry.resourceId)||a.entry.conceptId.localeCompare(b.entry.conceptId)).slice(0,Math.min(k,50))
}
