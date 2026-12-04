import {normalizeAlias,type ReleaseIndex} from './releaseIndex.js'
export function rankBM25(index:ReleaseIndex,question:string,band:string,k=5,k1=1.2,b=0.75){
 if(!Number.isInteger(k)||k<1||!Number.isFinite(k1)||k1<=0||!Number.isFinite(b)||b<0||b>1)return []
 const docs=index.entries.filter(e=>e.band===band).map(entry=>({entry,tokens:normalizeAlias(entry.aliases.join(' ')).split(' ').filter(Boolean)}))
 const query=[...new Set(normalizeAlias(question).split(' ').filter(Boolean))]
 if(!docs.length||!query.length)return []
 const avg=docs.reduce((s,d)=>s+d.tokens.length,0)/docs.length
 if(!avg)return []
 const idf=new Map(query.map(t=>{const df=docs.filter(d=>d.tokens.includes(t)).length;return [t,Math.log(1+(docs.length-df+.5)/(df+.5))]}))
 return docs.map(({entry,tokens})=>({entry,score:query.reduce((s,t)=>{
 const tf=tokens.filter(w=>w===t).length
 return s+(idf.get(t)??0)*tf*(k1+1)/(tf+k1*(1-b+b*tokens.length/avg))
 },0)})).filter(r=>r.score>0).sort((a,b)=>b.score-a.score||a.entry.resourceId.localeCompare(b.entry.resourceId)).slice(0,Math.min(k,50))
}
