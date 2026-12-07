import test from 'node:test'
import assert from 'node:assert/strict'
import {browseConcept} from '../.inquiry-test/question-led/parentBrowse.js'
import {validateBrowseNodes} from '../.inquiry-test/question-led/browseRegistry.js'
const node={id:'music',label:'Music',mappingStatus:'verified',conceptIds:['fixture:sound']}
const offering={id:'o',conceptId:'fixture:sound',band:'6-9',status:'approved',source:'synthetic test only',resourceIds:['good','unsafe','draft','wrongLanguage','unknownRights','badUrl','wrongBand']}
const good={id:'good',kind:'listen',status:'approved',safe:true,source:'synthetic test only',language:'en',bands:['6-9'],rights:'original'}
const pack={version:'fixture',offerings:[offering],resources:[good,{...good,id:'unsafe',safe:false},{...good,id:'draft',status:'draft'},{...good,id:'wrongLanguage',language:'ta'},{...good,id:'unknownRights',rights:'unknown'},{...good,id:'badUrl',href:'http://example.org'},{...good,id:'wrongBand',bands:['9-12']}]}
test('parent browse uses shared resource filters without inquiry readiness',()=>{
 const result=browseConcept(node,'fixture:sound',pack)
 assert.deepEqual(result.groups.flatMap(g=>g.resources.map(r=>r.id)),['good'])
})
test('parent browse rejects absent pack, unverified mapping and draft offering',()=>{
 assert.equal(browseConcept(node,'fixture:sound',null),null)
 assert.equal(browseConcept({...node,mappingStatus:'pending'},'fixture:sound',pack),null)
 assert.equal(browseConcept(node,'fixture:sound',{...pack,offerings:[{...offering,status:'draft'}]}),null)
})
test('registry rejects duplicate nodes and unavailable links',()=>{
 assert.deepEqual(validateBrowseNodes([node],pack),[])
 assert.ok(validateBrowseNodes([node,node],pack).length)
 assert.ok(validateBrowseNodes([node],null).length)
})
