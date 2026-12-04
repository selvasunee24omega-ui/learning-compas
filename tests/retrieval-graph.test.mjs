import test from 'node:test'
import assert from 'node:assert/strict'
import {expandConcepts} from '../.inquiry-test/retrieval/graph.js'
const index={version:'fixture',locale:'en',asOf:'2026-12-04',entries:['sun','fusion','atom','cell','draft'].map(id=>({conceptId:id,resourceId:id,aliases:[id],band:'6-9',source:'Synthetic'}))}
const edge=(from,to,extra={})=>({from,to,relation:'related',source:'Synthetic',status:'approved',releaseVersion:'fixture',...extra})
const edges=[edge('sun','fusion'),edge('fusion','atom'),edge('atom','sun'),edge('atom','cell'),edge('sun','draft',{status:'draft'}),edge('sun','cell',{releaseVersion:'old'}),edge('sun','cell',{source:''})]
test('bounded traversal preserves evidence path and avoids cycles',()=>{const result=expandConcepts(index,['sun'],edges,'6-9');assert.deepEqual(result.map(x=>x.entry.conceptId),['fusion','atom']);assert.equal(result[1].via.length,2);assert.deepEqual(expandConcepts(index,['sun'],edges,'6-9',3).map(x=>x.entry.conceptId),['fusion','atom','cell'])})
test('graph respects band, depth, seed and result limit',()=>{assert.deepEqual(expandConcepts(index,['sun'],edges,'12-15'),[]);assert.deepEqual(expandConcepts(index,['unknown'],edges,'6-9'),[]);assert.deepEqual(expandConcepts(index,['sun'],edges,'6-9',0),[]);assert.equal(expandConcepts(index,['sun'],edges,'6-9',2,1).length,1)})
