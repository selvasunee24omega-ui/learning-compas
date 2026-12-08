export type RecalledMoment={id:string;questionId:string;words:string;voice:'child'|'parent';kind:string}
export function confirmedContinuity(input:{moments:readonly RecalledMoment[];selectedIds:readonly string[];parentConfirmed:boolean;willing:boolean}){
 if(!input.parentConfirmed||!input.willing)return []
 const selected=new Set(input.selectedIds)
 return input.moments.filter(m=>selected.has(m.id)&&m.words.trim()).map(m=>({id:m.id,questionId:m.questionId,words:m.words,voice:m.voice,kind:m.kind,status:'historical-context' as const}))
}

import {expandConcepts} from '../retrieval/graph.js'
import type {ReviewedEdge} from '../retrieval/graph.js'
import type {ReleaseIndex} from '../retrieval/releaseIndex.js'
export type ScopedWonderLink={questionId:string;conceptId:string;childId:string;familyId:string;releaseVersion:string;parentConfirmed:boolean;archived:boolean}
// Research-only candidate bridge. Caller must authorize scope and authenticate index/edges.
// Never returns journal text or grants access; no persistence or automatic context injection.
export function relatedWonderIds(input:{index:ReleaseIndex;edges:readonly ReviewedEdge[];links:readonly ScopedWonderLink[];conceptId:string;band:string;scope:{familyId:string;childId:string}|null;willing:boolean;parentRequested:boolean}):string[]{
 const {index,edges,links,conceptId,band,scope}=input
 if(!scope?.familyId||!scope.childId||!input.willing||!input.parentRequested||index.locale!=='en'||!index.entries.some(e=>e.band===band&&e.conceptId===conceptId))return []
 const concepts=new Set([conceptId,...expandConcepts(index,[conceptId],edges,band,1,20).map(x=>x.entry.conceptId)])
 return [...new Set(links.filter(l=>l.familyId===scope.familyId&&l.childId===scope.childId&&l.releaseVersion===index.version&&l.parentConfirmed&&!l.archived&&concepts.has(l.conceptId)&&l.questionId.trim()).map(l=>l.questionId))].slice(0,20)
}

import type {Context,PrivateRecord} from '../family-repository.js'
// Fixture service adapter. read must enforce current authorization and learning consent.
export function authorizedRelatedWonders(input:Omit<Parameters<typeof relatedWonderIds>[0],'links'|'scope'>,context:Context,read:(c:Context)=>PrivateRecord[],current:()=>Context):string[]{
 const matches=(c:Context)=>c.familyId===context.familyId&&c.childId===context.childId&&c.generation===context.generation
 if(!input.willing||!input.parentRequested)return []
 if(!matches(current()))throw Error('Context mismatch')
 const records=read(context)
 if(!matches(current())||records.some(r=>r.familyId!==context.familyId||r.childId!==context.childId))throw Error('Context mismatch')
 const links:ScopedWonderLink[]=[]
 for(const r of records){
  if(r.kind!=='question'||!r.payload||typeof r.payload!=='object')continue
  const q=r.payload as Record<string,unknown>
  if(typeof q.conceptId!=='string'||typeof q.releaseVersion!=='string'||q.parentConfirmed!==true||q.archived!==false)continue
  links.push({questionId:r.id,conceptId:q.conceptId,releaseVersion:q.releaseVersion,parentConfirmed:true,archived:false,familyId:r.familyId,childId:r.childId})
 }
 return relatedWonderIds({...input,scope:context,links})
}
