import type {JournalRepository,Result} from './v1.js'
import {journalStore,parseJournalBackup,type Journal} from '../journal.js'
// Opaque session-local tokens; snapshots stay in memory and are never exported.
const snapshots=new Map<string,string>()
function revision(record:Journal){
 const token=crypto.randomUUID()
 snapshots.set(token,JSON.stringify(record))
 if(snapshots.size>8)snapshots.delete(snapshots.keys().next().value!)
 return token
}
class Conflict extends Error {}
class Invalid extends Error {}
export const localJournalRepository:JournalRepository<Journal,Journal> = {
 async read(){
  try {const record=journalStore.read();return {ok:true,value:{revision:revision(record),record}}}
  catch{return {ok:false,error:'unavailable'}}
 },
 async mutate(request):Promise<Result<{revision:string;record:Journal}>>{
  // Existing store serializes writes using Web Locks. Do not claim equivalent
  // concurrency guarantees in browsers without this facility.
  if(typeof navigator==='undefined'||!navigator.locks)return {ok:false,error:'unavailable'}
  try{
   const record=await journalStore.update(latest=>{
    if(snapshots.get(request.expectedRevision)!==JSON.stringify(latest))throw new Conflict()
    try{parseJournalBackup(JSON.stringify({...request.payload,version:1}))}catch{throw new Invalid()}
    snapshots.delete(request.expectedRevision)
    return request.payload
   })
   return {ok:true,value:{revision:revision(record),record}}
  }catch(e){
   return {ok:false,error:e instanceof Conflict?'conflict':e instanceof Invalid?'invalid':e instanceof Error&&e.name==='QuotaExceededError'?'quota':'unavailable'}
  }
 }
}
// Not wired into UI; existing direct writers must be reconciled before adoption.
