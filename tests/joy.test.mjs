import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {selectJoy,validJoy} from '../.inquiry-test/joy.js'
const joy={mode:'story',purpose:'encounter',fictional:true,factualNote:'Fiction is not evidence.',culturalContext:'Familiar context',accessibleAlternative:'Listen or skip'}
const resource={id:'fixture',title:'Fixture',status:'approved',safe:true,rights:'original',source:'Synthetic test fixture',language:'en',bands:['6-9'],detail:{entry:'any-suitable-stage',joy}}
const offering={id:'fixture-offer',conceptId:'fixture-concept',status:'approved',band:'6-9',depth:'meaning',resourceIds:['fixture']}
const ctx={inquiry:{text:'Notice a leaf',ageBand:'6-9',readiness:'concrete',hazard:'none-reported',intent:'observe'},language:'en',conceptId:'fixture-concept',paused:false,declined:false,distressed:false,sensitive:false,privateInner:false,directAnswer:false,requestedMode:'story'}
const pick=(c=ctx,o=offering,r=resource)=>selectJoy(c,[o],[r])
test('eligible synthetic resource selected',()=>assert.equal(pick()?.id,'fixture'))
test('Joy requires explicit request',()=>assert.equal(pick({...ctx,requestedMode:undefined}),null))
test('agency and sensitive context override Joy',()=>{for(const key of ['paused','declined','distressed','sensitive','privateInner','directAnswer'])assert.equal(pick({...ctx,[key]:true}),null,key)})
test('hazard and shared safety policy override Joy',()=>{for(const hazard of ['unknown','present'])assert.equal(pick({...ctx,inquiry:{...ctx.inquiry,hazard}}),null);assert.equal(pick({...ctx,inquiry:{...ctx.inquiry,text:'touch fire'}}),null)})
test('age, language, concept and mode mismatch excluded',()=>{for(const c of [{...ctx,language:'ta'},{...ctx,conceptId:'other'},{...ctx,requestedMode:'humour'},{...ctx,inquiry:{...ctx.inquiry,ageBand:'9-12'}}])assert.equal(pick(c),null)})
test('draft or unsafe or unlinked resources excluded',()=>{assert.equal(pick(ctx,{...offering,status:'draft'}),null);for(const r of [{...resource,status:'draft'},{...resource,safe:false},{...resource,rights:'unknown'},{...resource,id:'unlinked'}])assert.equal(pick(ctx,offering,r),null)})
test('metadata requires factual note and accessibility alternative',()=>{assert.equal(validJoy(joy),true);assert.equal(validJoy({...joy,factualNote:''}),false);assert.equal(validJoy({...joy,accessibleAlternative:''}),false)})
test('at most one resource returned',()=>assert.equal(selectJoy(ctx,[offering],[resource,resource])?.id,'fixture'))
test('all twelve original candidates remain blocked drafts',()=>{const d=JSON.parse(readFileSync(new URL('../content/joy-candidates.review.json',import.meta.url),'utf8'));assert.equal(d.release,'blocked');assert.equal(d.resources.length,12);assert.equal(new Set(d.resources.map(r=>r.id)).size,12);assert.ok(d.resources.every(r=>r.status==='draft'&&r.safe===false));assert.equal(d.resources.find(r=>r.id==='JOY-R011').releaseBlocked,true)})
