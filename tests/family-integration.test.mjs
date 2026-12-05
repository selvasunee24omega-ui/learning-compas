import test from 'node:test'
import assert from 'node:assert/strict'
import {authorize} from '../.inquiry-test/family-authorization.js'
import {createFixtureRepository} from '../.inquiry-test/family-repository.js'
import {buildEngineContext} from '../.inquiry-test/family-engine-context.js'
import {changeDevelopmentBand} from '../.inquiry-test/family-development.js'
test('integrated fictional family lifecycle and revocation',()=>{
 const session={accountId:'parent',expiresAt:100,revoked:false},membership={accountId:'parent',familyId:'f',active:true}
 const children=['a','b','c'];let generation=1,active='a';const withdrawn=new Set()
 const repo=createFixtureRepository((scope,operation)=>authorize(session,{...scope,operation,purpose:'learning'},membership,children.includes(scope.childId)?{id:scope.childId,familyId:'f',active:true}:null,{accountId:'parent',familyId:'f',childId:scope.childId,active:children.includes(scope.childId),operations:['read','write','export','delete']},{familyId:'f',childId:scope.childId,purpose:'learning',active:!withdrawn.has(scope.childId)},1),()=>generation)
 const context=()=>({familyId:'f',childId:active,generation})
 for(const id of children){active=id;generation++;const c=context();repo.write(c,{familyId:'f',childId:id,id:'shared-encounter',kind:'question',revision:1,payload:'question '+id})}
 const stale=context();active='a';generation++;const c=context()
 assert.throws(()=>repo.read(stale));assert.throws(()=>repo.read({...c,familyId:'other'}))
 const d=changeDevelopmentBand({...c,band:'6-9',revision:1},c,'9-12',1)
 assert.equal(buildEngineContext(c,d,repo.read,context).records[0].payload,'question a')
 assert.equal(repo.export(c).length,1)
 withdrawn.add('a');assert.throws(()=>repo.read(c));assert.throws(()=>repo.export(c));repo.remove(c,'shared-encounter',1)
 active='b';generation++;assert.equal(repo.read(context())[0].payload,'question b')
 active='c';generation++;assert.equal(repo.read(context())[0].payload,'question c')
})
