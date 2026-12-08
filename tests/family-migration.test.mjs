import test from 'node:test'
import assert from 'node:assert/strict'
import {planLegacyMigration} from '../.inquiry-test/family-migration.js'
test('migration requires explicit scope and preserves linked groups and original',()=>{
 const c={familyId:'f',childId:'a',generation:1},r=[{id:'q',links:['e']},{id:'e',links:[]},{id:'sample',links:[],syntheticSample:true}]
 assert.equal(planLegacyMigration(r,['q','e'],c,c,true,true).preserveSource,true)
 for(const ids of [['q'],['sample'],['missing'],['e','e']])assert.throws(()=>planLegacyMigration(r,ids,c,c,true,true))
 assert.throws(()=>planLegacyMigration(r,['e'],c,{...c,childId:'b'},true,true))
 assert.throws(()=>planLegacyMigration(r,['e'],c,c,true,false))
})
