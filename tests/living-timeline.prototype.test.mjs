import test from 'node:test';
import assert from 'node:assert/strict';
import {livingTimeline} from '../src/living-timeline.ts';
const events=[{id:'late',start:1900,end:null,label:'1900',reviewed:true},{id:'early',start:-100,end:-90,label:'approximate range',reviewed:true},{id:'unknown',start:null,end:null,label:'unknown',reviewed:true},{id:'draft',start:1,end:null,label:'1',reviewed:false}];
const save=(eventId,extra={})=>({scope:'a',eventId,encounterId:'e',confirmed:true,saved:true,...extra});
test('empty and unconfirmed encounters excluded',()=>assert.deepEqual(livingTimeline('a',events,[save('late',{confirmed:false}),save('early',{syntheticSample:true}),save('unknown',{saved:false})]),[]));
test('chronology, uncertainty, deduplication and scope',()=>assert.deepEqual(livingTimeline('a',events,[save('late'),save('early'),save('early'),save('unknown'),save('draft'),save('late',{scope:'b'})]).map(e=>e.id),['early','late','unknown']));
test('other scope and unrelated events excluded',()=>assert.deepEqual(livingTimeline('a',events,[save('late',{scope:'b'})]),[]));
test('invalid intervals and duplicate catalog identifiers excluded',()=>assert.deepEqual(livingTimeline('a',[...events,events[0],{id:'bad',start:5,end:1,label:'bad',reviewed:true}],[save('late'),save('bad')]),[]));
