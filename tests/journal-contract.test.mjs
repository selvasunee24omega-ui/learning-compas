import test from 'node:test'
import assert from 'node:assert/strict'
import {localJournalRepository} from '../.inquiry-test/contracts/journalAdapter.js'
test('journal adapter rejects writes without locking',async()=>{
 const descriptor=Object.getOwnPropertyDescriptor(globalThis,'navigator')
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{}})
 try{assert.deepEqual(await localJournalRepository.mutate({expectedRevision:'fixture',payload:{observations:[],questions:[],explorations:[]}}),{ok:false,error:'unavailable'})}
 finally{if(descriptor)Object.defineProperty(globalThis,'navigator',descriptor);else delete globalThis.navigator}
})
