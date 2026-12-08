import type {Operation} from './family-authorization.js'
export type Scope={familyId:string;childId:string}
export type PrivateRecord=Scope & {id:string;revision:number;kind:string;payload:unknown}
export type Context=Scope & {generation:number}
// In-memory test adapter only. Trusted service must supply authorization and session generation.
export function createFixtureRepository(allowed:(scope:Scope,operation:Operation)=>boolean,currentGeneration:()=>number){
 const records=new Map<string,PrivateRecord>()
 const key=(s:Scope,id:string)=>JSON.stringify([s.familyId,s.childId,id])
 function check(c:Context,op:Operation){
  if(!c.familyId?.trim()||!c.childId?.trim()||!Number.isSafeInteger(c.generation)||c.generation!==currentGeneration()||allowed({familyId:c.familyId,childId:c.childId},op)!==true)throw Error('Access denied')
 }
 function scoped(c:Scope){return [...records.values()].filter(r=>r.familyId===c.familyId&&r.childId===c.childId)}
 return {
  read(c:Context){check(c,'read');return structuredClone(scoped(c))},
  export(c:Context){check(c,'export');return structuredClone(scoped(c))},
  write(c:Context,r:PrivateRecord){check(c,'write');if(r.familyId!==c.familyId||r.childId!==c.childId||!r.id?.trim()||!r.kind?.trim()||!Number.isSafeInteger(r.revision))throw Error('Invalid record')
   const k=key(c,r.id),old=records.get(k)
   if(r.revision!==(old?.revision??0)+1||old&&old.kind!==r.kind)throw Error('Revision conflict')
   records.set(k,structuredClone(r))
  },
  remove(c:Context,id:string,revision:number){check(c,'delete');const k=key(c,id),old=records.get(k);if(!old||old.revision!==revision)throw Error('Revision conflict');records.delete(k)}
 }
}
