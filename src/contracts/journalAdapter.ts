import type {JournalRepository,Result} from './v1.js'
import {journalStore,parseJournalBackup,type Journal} from '../journal.js'
// Snapshot token is local only; never transmit or log it. Existing storage format unchanged.
const revision=(record:Journal)=>JSON.stringify(record)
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
    if(revision(latest)!==request.expectedRevision)throw new Conflict()
    try{parseJournalBackup(JSON.stringify({...request.payload,version:1}))}catch{throw new Invalid()}
    return request.payload
   })
   return {ok:true,value:{revision:revision(record),record}}
  }catch(e){
   return {ok:false,error:e instanceof Conflict?'conflict':e instanceof Invalid?'invalid':e instanceof Error&&e.name==='QuotaExceededError'?'quota':'unavailable'}
  }
 }
}
// Not wired into UI; existing direct writers must be reconciled before adoption.
