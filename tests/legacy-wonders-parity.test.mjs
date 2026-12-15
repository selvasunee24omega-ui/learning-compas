import test from 'node:test'
import assert from 'node:assert/strict'
import {domains,inquiryPlan} from '../.inquiry-test/question-led/inquiryPolicy.js'
import {loadGraph,lookup,related,runtimeGraph} from '../.inquiry-test/question-led/knowledgeGraph.js'
import {registryIds,sunCandidate} from '../.inquiry-test/question-led/sunInquiryCandidate.js'
test('all twelve legacy domain lenses retain review and willingness gates',()=>{
 assert.equal(new Set(domains.map(d=>d.id)).size,12)
 for(const d of domains){
 const r={question:'Why?',domain:d.id,answer:'Fixture',mechanism:'Fixture',evidence:'Fixture',uncertainty:'Fixture',source:'https://example.org',status:'draft'}
 assert.equal(inquiryPlan('Why?',d.id,[r]).kind,'gap')
 assert.equal(inquiryPlan('Why?',d.id,[{...r,status:'reviewed'}]).kind,'answer')
 assert.equal(inquiryPlan('Why?',d.id,[r],false).kind,'pause')
 }
})
test('legacy graph stays unreleased and synthetic traversal is bounded and cycle safe',()=>{
 assert.equal(runtimeGraph.nodes.size,0)
 assert.equal(loadGraph(sunCandidate,registryIds).nodes.size,0)
 const fixture={...sunCandidate,nodes:sunCandidate.nodes.map(n=>({...n,record:{...n.record,status:'reviewed'}})),edges:sunCandidate.edges.map(e=>({...e,status:'reviewed'}))}
 const graph=loadGraph(fixture,registryIds)
 assert.equal(lookup(graph,'Why does the Sun shine?').length,1)
 assert.equal(related(graph,'SCI-ES-016',2).length,2)
 const cyclic=loadGraph({...fixture,edges:[...fixture.edges,{from:'SCI-SI-015',to:'SCI-ES-016',relation:'related',status:'reviewed',source:'https://example.org'}]},registryIds)
 assert.equal(related(cyclic,'SCI-ES-016',10).length,3)
 assert.throws(()=>loadGraph(fixture,new Set()),/Unknown concept/)
})
