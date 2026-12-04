import test from 'node:test'
import assert from 'node:assert/strict'
import {fuseRanks} from '../.inquiry-test/retrieval/fusion.js'
const entry=id=>({conceptId:id,resourceId:id,band:'6-9',aliases:[id],source:'Synthetic'})
const [a,b,c]=['a','b','c'].map(entry)
const index={version:'fixture',locale:'en',asOf:'2026-12-04',entries:[a,b,c]}
const channel=(name,entries,extra={})=>({channel:name,releaseVersion:'fixture',locale:'en',entries,...extra})
test('consensus ranks first and preserves channel contributions',()=>{const r=fuseRanks(index,[channel('bm25',[a,b]),channel('vector',[c,b]),channel('graph',[b])],'6-9');assert.equal(r[0].entry.resourceId,'b');assert.equal(r[0].contributions.length,3);assert.ok(Math.abs(r[0].score-(2/62+1/61))<1e-12)})
test('release scope and deduplication',()=>{const r=fuseRanks(index,[channel('bm25',[entry('unknown'),a,a]),channel('vector',[b],{releaseVersion:'old'}),channel('graph',[c],{locale:'ta'})],'6-9');assert.equal(r.length,1);assert.equal(r[0].score,1/61);assert.deepEqual(fuseRanks(index,[channel('bm25',[a])],'12-15'),[])})
test('duplicate channels and invalid configuration fail closed',()=>{assert.deepEqual(fuseRanks(index,[channel('bm25',[a]),channel('bm25',[b])],'6-9'),[]);assert.deepEqual(fuseRanks(index,[channel('bm25',[a])],'6-9',5,0),[])})
