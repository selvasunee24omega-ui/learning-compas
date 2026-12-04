import {test} from 'node:test'
import assert from 'node:assert/strict'
import {contextualLibrary} from '../.inquiry-test/question-led/contextualLibrary.js'
const library={medium:'picture-book',creator:'Synthetic',identifier:'fixture',culturalContext:'Fixture',purpose:'Observe birds',readiness:'Concrete',accessRoute:'Fixture',availabilityChecked:'2026-11-01',permittedUse:'Link only',accessibleAlternative:'Description',introduction:'Notice one detail'}
const resource={id:'r',title:'Synthetic book',kind:'read',status:'approved',safe:true,language:'en',bands:['6-9'],source:'Fixture',rights:'link-only',href:'https://example.org/book',instruction:'Read together',detail:{entry:'any-suitable-stage',library}}
const offering={id:'o',conceptId:'birds',band:'6-9',status:'approved',terms:['Why are penguins birds?'],resourceIds:['r','r2']}
const pack={version:'test',offerings:[offering],resources:[resource,{...resource,id:'r2',detail:{...resource.detail,library:{...library,medium:'documentary'}}}]}
const ctx={band:'6-9',language:'en',willing:true,safe:true,paused:false,sensitive:false,privateInner:false,requested:true,readinessConfirmed:true,skipped:[],today:'2026-12-04'}
const select=(c={},p=pack,q='Why are penguins birds?')=>contextualLibrary(q,p,{...ctx,...c})
test('selects one relevant resource and honors medium and skip',()=>{
 assert.equal(select().id,'r')
 assert.equal(select({medium:'documentary'}).id,'r2')
 assert.equal(select({skipped:['r']}).id,'r2')
 assert.equal(select({skipped:['r','r2']}),null)
 assert.equal(select({},pack,'unrelated question'),null)
})
test('library abstains for unsafe, paused, private or unwanted encounters',()=>{
 for(const c of [{safe:false},{paused:true},{sensitive:true},{privateInner:true},{willing:false},{requested:false},{readinessConfirmed:false},{language:'ta'},{band:'unknown'}])assert.equal(select(c),null)
})
test('rejects stale, future, malformed, draft, unsafe and invalid links',()=>{
 for(const r of [{...resource,status:'draft'},{...resource,safe:false},{...resource,rights:'unknown'},{...resource,href:'https://user:pass@example.org'},{...resource,href:undefined},...['2025-01-01','2027-01-01','2026-02-30'].map(availabilityChecked=>({...resource,detail:{...resource.detail,library:{...library,availabilityChecked}}}))]){
  assert.equal(select({}, {...pack,resources:[r]}),null)
 }
})
