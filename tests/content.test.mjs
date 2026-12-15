import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {stage,release,validate,importRows} from '../.inquiry-test/content.js'
const source=JSON.parse(readFileSync(new URL('../content/staging/math-source.json',import.meta.url),'utf8'))
const raw=importRows(source,'math-draft-v1')
test('inventory counts and validation',()=>{const s=stage(raw);assert.equal(s.concepts.length,394);assert.equal(s.offerings.length,1784);assert.equal(s.edges.length,673)})
test('draft release empty',()=>{const s=release(raw);assert.equal(s.concepts.length+s.offerings.length+s.edges.length,0)})
test('duplicate rejected',()=>assert.throws(()=>stage({...raw,concepts:[...raw.concepts,raw.concepts[0]]})))
test('dangling edge rejected',()=>assert.throws(()=>stage({...raw,edges:[...raw.edges,{...raw.edges[0],to:'missing'}]})))
test('repeat staging deterministic',()=>assert.deepEqual(stage(raw),stage(raw)))
test('approved hard cycle rejected',()=>{const [a,b]=raw.concepts;const edge={from:a.id,to:b.id,type:'requires_for',status:'approved',sourceRow:'synthetic'};assert.ok(validate({...raw,edges:[edge,{...edge,from:b.id,to:a.id}]}).includes('approved prerequisite cycle'))})
test('approved offering requires approved concept',()=>{const s=structuredClone(raw);s.offerings[0].status='approved';assert.equal(release(s).offerings.length,0)})
