import test from 'node:test'
import assert from 'node:assert/strict'
import {saveEncounter,correctCaption,removeEvent} from '../.inquiry-test/living-timeline-actions.js'
import {livingTimeline} from '../.inquiry-test/living-timeline.js'
const e={id:'fixture',revision:'1',title:'Fixture',domain:'Science',source:'Synthetic',start:1,end:null,label:'1 CE',precision:'year',reviewed:true}
test('save requires actual confirmation and voluntary action',()=>{assert.deepEqual(saveEncounter([],'a',e,'x',false,true),[]);assert.deepEqual(saveEncounter([],'a',e,'x',true,false),[]);assert.deepEqual(saveEncounter([],'a',{...e,reviewed:false},'x',true,true),[])})
test('duplicate saves idempotent; repeated encounters retained',()=>{let r=saveEncounter([],'a',e,'x',true,true);r=saveEncounter(r,'a',e,'x',true,true);assert.equal(r.length,1);r=saveEncounter(r,'a',e,'y',true,true);assert.equal(r.length,2);assert.equal(livingTimeline('a',[e],r).length,1)})
test('caption correction and deletion scoped; no automatic restoration',()=>{let r=saveEncounter([],'a',e,'x',true,true);r=saveEncounter(r,'b',e,'x',true,true);r=correctCaption(r,'a',e.id,'My note');assert.equal(r[0].caption,'My note');assert.equal(r[1].caption,undefined);r=removeEvent(r,'a',e.id);assert.deepEqual(livingTimeline('a',[e],r),[]);assert.equal(livingTimeline('b',[e],r).length,1)})
