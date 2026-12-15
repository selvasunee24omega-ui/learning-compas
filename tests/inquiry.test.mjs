import test from 'node:test'
import assert from 'node:assert/strict'
import {decide,registry} from '../.inquiry-test/inquiry.js'
const base={text:'Why do birds fly together?',ageBand:'6-9',readiness:'abstract',hazard:'unknown'}
const cases=[
['reason',{},'listen'],['evidence',{priorEvidence:true},'evidence'],['unknown age',{ageBand:'unknown'},'observe'],['concrete',{readiness:'concrete'},'observe'],['toddler without adult',{ageBand:'0-3'},'wait'],['toddler with adult',{ageBand:'0-3',adultPresent:true},'toddler'],['direct teaching',{intent:'explain'},'teach'],['pause',{intent:'wait'},'wait'],['reflection no consent',{intent:'reflect'},'wait'],['reflection consent',{intent:'reflect',reflectionConsent:true},'reflect'],['danger overrides explanation',{text:'How to touch a live socket?',intent:'explain'},'safety'],['explicit hazard',{hazard:'present'},'safety'],['invalid age',{ageBand:'bad'},'wait'],['empty',{text:' '},'wait'],['expression',{intent:'express'},'express'],['compare',{intent:'compare'},'compare']]
for(const [name,delta,id] of cases)test(name,()=>{const d=decide({...base,...delta});assert.equal(d.invitation.id,id);assert.ok(d.alternatives.length<=2);if(['safety','reflect','wait'].includes(id))assert.equal(d.canRecord,false);if(id==='safety')assert.equal(d.alternatives.length,0)})
test('unique routine IDs and legacy slots',()=>{assert.equal(new Set(registry.map(r=>r.id)).size,registry.length);assert.ok(registry.every(r=>r.legacySlot>=0&&r.legacySlot<8))})
