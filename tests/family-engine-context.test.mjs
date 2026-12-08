import test from 'node:test'
import assert from 'node:assert/strict'
import {buildEngineContext} from '../.inquiry-test/family-engine-context.js'
const c={familyId:'f',childId:'a',generation:1},d={familyId:'f',childId:'a',band:'6-9'},r={familyId:'f',childId:'a',id:'1',revision:1,kind:'question',payload:'why'}
test('context includes only eligible scoped records',()=>{const out=buildEngineContext(c,d,()=>[r,{...r,kind:'consent'}],()=>c);assert.deepEqual(out.records,[r]);assert.equal(out.band,'6-9')})
test('mixed records or development rejected',()=>{assert.throws(()=>buildEngineContext(c,d,()=>[r,{...r,childId:'b'}],()=>c));assert.throws(()=>buildEngineContext(c,{...d,childId:'b'},()=>[],()=>c))})
test('switch during retrieval invalidates context',()=>{let current=c;assert.throws(()=>buildEngineContext(c,d,()=>{current={...c,generation:2};return [r]},()=>current))})
