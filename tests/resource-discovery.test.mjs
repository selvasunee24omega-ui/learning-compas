import test from 'node:test'
import assert from 'node:assert/strict'
import {discoveryPlan,stageDiscovery} from '../.inquiry-test/retrieval/resource-discovery.js'
const concepts=[{id:'fixture',domain:2,publicLabel:'Light and shadows'}]
const sources=[{host:'example.test',accessApproved:true,domains:[2]},{host:'blocked.test',accessApproved:false,domains:[2]}]
test('only approved sources and public concept labels enter plan',()=>{assert.deepEqual(discoveryPlan('fixture',concepts,sources,'en'),[{host:'example.test',conceptId:'fixture',query:'Light and shadows'}]);assert.deepEqual(discoveryPlan('private question',concepts,sources,'en'),[]);assert.deepEqual(discoveryPlan('fixture',concepts,sources,'ta'),[])})
test('candidate intake deduplicates and cannot grant release',()=>{const p=discoveryPlan('fixture',concepts,sources,'en');const x={sourceHost:'example.test',url:'https://example.test/item',title:'Fixture',conceptId:'fixture',language:'en',runtimeEligible:true};const r=stageDiscovery(p,[x,{...x,url:x.url+'#part'},{...x,url:'https://example.test.evil.test/item'},{...x,language:'ta'},{...x,conceptId:'other'}]);assert.equal(r.length,1);assert.equal(r[0].runtimeEligible,false);assert.equal(r[0].status,'candidate')})
