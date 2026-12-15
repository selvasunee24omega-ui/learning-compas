import test from 'node:test'
import assert from 'node:assert/strict'
import {localJournalRepository as repo} from '../.inquiry-test/contracts/journalAdapter.js'
test('serialized journal mutations reject stale revisions and invalid links',async()=>{
 const descriptors=new Map(['navigator','localStorage'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]))
 const empty={observations:[],questions:[],explorations:[],inquiries:[],understanding:[]}
 let raw=JSON.stringify(empty),queue=Promise.resolve()
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>raw,setItem:(_,v)=>{raw=v}}})
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{locks:{request:(_,fn)=>{const next=queue.then(fn);queue=next.catch(()=>{});return next}}}})
 try{
 const a=await repo.read(),b=await repo.read()
 assert.equal(a.ok,true);assert.equal(b.ok,true)
 assert.match(a.value.revision,/^[0-9a-f-]{36}$/i)
 const q={id:'q1',date:'2026-12-04',title:'Synthetic question'}
 const [first,second]=await Promise.all([repo.mutate({expectedRevision:a.value.revision,payload:{...empty,questions:[q]}}),repo.mutate({expectedRevision:b.value.revision,payload:{...empty,questions:[{...q,id:'q2'}]}})])
 assert.equal(first.ok,true);assert.deepEqual(second,{ok:false,error:'conflict'})
 const before=raw
 assert.deepEqual(await repo.mutate({expectedRevision:first.value.revision,payload:{...empty,questions:[{...q,parentQuestionId:'missing'}]}}),{ok:false,error:'invalid'})
 assert.equal(raw,before)
 }finally{for(const [k,d] of descriptors){if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k]}}
})
