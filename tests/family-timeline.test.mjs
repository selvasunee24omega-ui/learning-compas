import test from 'node:test'
import assert from 'node:assert/strict'
import {familyTimeline} from '../.inquiry-test/family-timeline.js'
import {createFixtureRepository} from '../.inquiry-test/family-repository.js'
test('timeline isolates siblings and rejects stale or mixed contexts',()=>{
 let c={familyId:'f',childId:'a',generation:1}
 const repo=createFixtureRepository(s=>s.familyId==='f'&&s.childId===c.childId,()=>c.generation)
 const events=[{id:'e',revision:'1',title:'Discovery',domain:'science',source:'fixture',start:1868,end:null,label:'1868',precision:'year',reviewed:true}]
 const save=(syntheticSample=false)=>repo.write(c,{familyId:c.familyId,childId:c.childId,id:'t',revision:1,kind:'timeline',payload:{eventId:'e',revision:'1',encounterId:'shared',confirmed:true,saved:true,syntheticSample}})
 const view=()=>familyTimeline(c,events,repo.read,()=>c)
 save();assert.equal(view().length,1)
 const stale=c;c={...c,childId:'b',generation:2};assert.equal(view().length,0);save();assert.equal(view().length,1)
 assert.throws(()=>familyTimeline(stale,events,repo.read,()=>c))
 c={...c,childId:'c',generation:3};save(true);assert.equal(view().length,0)
 c={...c,childId:'a',generation:4};repo.remove(c,'t',1);assert.equal(view().length,0)
 c={...c,childId:'b',generation:5};assert.equal(view().length,1)
 assert.throws(()=>familyTimeline(c,events,()=>[{...c,childId:'a'}],()=>c))
})
