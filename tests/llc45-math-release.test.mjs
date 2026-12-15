import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {stageToolkit,adaptToolkitRelease} from '../.inquiry-test/toolkit-release.js'
import {retrieve,sharedResources} from '../.inquiry-test/pedagogy.js'
const load=()=>JSON.parse(readFileSync(new URL('../content/staging/llc45-math-resource-pack.json',import.meta.url)))
const ctx={text:'place value fractions equal groups kolam length tally doubling shopping',ageBand:'6-9',readiness:'abstract'}
test('eight math resources stage without approval',()=>{const s=stageToolkit(load());assert.equal(s.pack.resources.length,8);assert.equal(s.pack.offerings.length,8);assert.ok(s.editorial.records.every(r=>r.approval==='blocked'))})
test('every blocked resource rejects attempted release even with synthetic evidence',()=>{const s=stageToolkit(load());for(const r of s.pack.resources){const o=s.pack.offerings.find(o=>o.resourceIds.includes(r.id));assert.throws(()=>adaptToolkitRelease(s,[r.id,o.id],{[r.id]:{source:'test only',rights:'test only',safety:'test only',access:'test only'}}),/blocked or lacks review evidence/)}})
test('draft pack cannot supply runtime retrieval or shared resources',()=>{const s=stageToolkit(load());assert.deepEqual(retrieve(ctx,s.pack),[]);const matches=s.pack.offerings.map(offering=>({offering}));assert.deepEqual(sharedResources(matches,s.pack,'math'),[])})
test('premature safe or approved flags rejected at staging',()=>{for(const patch of [{safe:true},{status:'approved'}]){const s=load();Object.assign(s.pack.resources[0],patch);assert.throws(()=>stageToolkit(s),/Invalid toolkit resource/)}})
test('empty approval cannot produce release',()=>assert.throws(()=>adaptToolkitRelease(stageToolkit(load()),[],{}),/Unknown or unlinked/))
