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

test('navigation projection preserves every Atlas node without carrying draft concept metadata', async () => {
 const { readFileSync } = await import('node:fs')
 const { parentNavigation } = await import('../.inquiry-test/parent-navigation.js')
 const registry = JSON.parse(readFileSync(new URL('../content/staging/llc88-navigation.json', import.meta.url), 'utf8'))
 const index = JSON.parse(readFileSync(new URL('../content/staging/llc88-unified-reconciliation-index.json', import.meta.url), 'utf8'))
 const flatten = nodes => nodes.flatMap(node => [node, ...flatten(node.children ?? [])])
 const labels = flatten(parentNavigation)
 assert.deepEqual(labels.map(({ id, label }) => [id, label]), flatten(registry.doorways).map(({ id, label }) => [id, label]))
 assert.deepEqual(new Set(labels.map(node => node.id)), new Set(index.index.map(record => record.nodeId)))
 assert.deepEqual(parentNavigation.map(node => node.children.length), [12, 12, 14, 14])
 assert.equal(labels.length, 812)
 assert.deepEqual(validateBrowseNodes(parentNavigation, null), [])
 assert.ok(labels.every(node => !node.conceptIds?.length))
})

test('expired library access is withheld from shared resource categories', async () => {
 const { sharedResources } = await import('../.inquiry-test/pedagogy.js')
 const candidate = date => ({...good,detail:{library:{availabilityChecked:date}}})
 const matches = [{offering,resource:undefined}]
 const eligible = date => sharedResources(matches,{...pack,resources:[candidate(date)]},'listen','en','2026-12-09')
 assert.equal(eligible('2026-12-01').length,1)
 assert.deepEqual(eligible('2025-01-01'),[])
 assert.deepEqual(eligible('2026-12-10'),[])
 assert.deepEqual(eligible('2026-11-31'),[])
})
