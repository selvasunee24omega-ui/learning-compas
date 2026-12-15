import test from 'node:test'
import assert from 'node:assert/strict'
import {planDataRight} from '../.inquiry-test/family-data-rights.js'
test('data rights plans are child scoped and never claim completion',()=>{
 const c={familyId:'f',childId:'a',generation:1},r={...c,id:'r',revision:1,kind:'journal',payload:'private'}
 assert.deepEqual(planDataRight(c,'delete',[r],true,c,true),{operation:'delete',scope:{familyId:'f',childId:'a'},records:[{id:'r',revision:1}],status:'planned'})
 assert.throws(()=>planDataRight(c,'export',[{...r,childId:'b'}],true,c,true))
 assert.throws(()=>planDataRight(c,'delete',[r],true,{...c,generation:2},true))
 assert.throws(()=>planDataRight(c,'delete',[r],true,c,false))
 assert.throws(()=>planDataRight(c,'export',[r],false,c,true))
})
