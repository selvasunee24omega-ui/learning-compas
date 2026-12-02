import { loadGraph, lookup, related } from './knowledgeGraph'
import { registryIds, sunCandidate } from './sunInquiryCandidate'
import { domains, inquiryPlan, type InquiryRecord } from './inquiryPolicy'
import { knowledgeFor } from './wonderKnowledge'
import { findWonders, type Question } from './journal'
function check(value: unknown, label: string) { if (!value) throw new Error(label) }
export function runInquiryRegression() {
 const draft=loadGraph(sunCandidate,registryIds)
 check(draft.nodes.size===0,'Unapproved candidate excluded')
 const fixture={...sunCandidate,nodes:sunCandidate.nodes.map(n=>({...n,record:{...n.record,status:'reviewed' as const}})),edges:sunCandidate.edges.map(e=>({...e,status:'reviewed' as const}))}
 const graph=loadGraph(fixture,registryIds)
 check(lookup(graph,'Why does the Sun shine?').length===1,'Alias retrieval')
 check(related(graph,'SCI-ES-016',2).length===2,'Bounded graph traversal')
 const cyclic=loadGraph({...fixture,edges:[...fixture.edges,{from:'SCI-SI-015',to:'SCI-ES-016',relation:'related',status:'reviewed',source:'https://example.org'}]},registryIds)
 check(related(cyclic,'SCI-ES-016',10).length===3,'Cycle protection')
 let rejected=false
 try {loadGraph(fixture,new Set())} catch {rejected=true}
 check(rejected,'Unknown IDs rejected')
 check(domains.length === 12 && new Set(domains.map(d=>d.id)).size === 12,'Atlas coverage')
 for (const d of domains) {
  const r: InquiryRecord = {question:'Why?',domain:d.id,answer:'Synthetic answer',mechanism:'Synthetic reason',evidence:'Synthetic evidence',uncertainty:'Synthetic limitation',source:'https://example.org',status:'draft'}
  check(inquiryPlan('Why?',d.id,[r]).kind==='gap','Draft blocked '+d.id)
  check(inquiryPlan('Why?',d.id,[{...r,status:'reviewed'}]).kind==='answer','Reviewed fixture '+d.id)
  check(inquiryPlan('Why?',d.id,[r],false).kind==='pause','Decline '+d.id)
 }
 check(knowledgeFor('Why does the Sun shine?')?.id==='solar-fusion','Sun branch')
 check(knowledgeFor('What is inside a proton, neutron and electron?')?.id==='particle-structure','Particle branch')
 check(knowledgeFor('What is inside an electron?')?.unknown.includes('No experimentally established'),'Unknown frontier')
 const q: Question={id:'synthetic',date:'2026-12-02',title:'What is inside an electron?',context:'Sun conversation',intention:'I want to discover it'}
 check(findWonders([q],'What was that about the Sun?')[0]?.id===q.id,'Cued recall')
 check(findWonders([{...q,archived:true}],'Sun').length===0,'Archive')
 for(const question of ['Why is the evening sky darker?','Can a chick hatch from a cooked egg?','How can we help the ocean?','How do ants carry weight?','Why do birds migrate?','Is a rock alive?']) {
  check(inquiryPlan(question,'01',[]).kind==='gap','Missing content must not invent: '+question)
 }
}
