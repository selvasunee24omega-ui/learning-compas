import test from 'node:test'
import assert from 'node:assert/strict'
import {loadFamilyWorkspace} from '../.inquiry-test/family-workspace.js'
test('late workspace response cannot populate a sibling workspace',async()=>{
 let c={familyId:'f',childId:'a',generation:1}
 const d={...c,band:'6-9'}
 let finish
 const pending=loadFamilyWorkspace(c,d,[],()=>new Promise(resolve=>{finish=resolve}),()=>c)
 c={...c,childId:'b',generation:2};finish([])
 await assert.rejects(pending,/Context mismatch/)
 const result=await loadFamilyWorkspace(c,{...c,band:'9-12'},[],async()=>[],()=>c)
 assert.equal(result.scope.childId,'b');assert.deepEqual(result.timeline,[])
})
