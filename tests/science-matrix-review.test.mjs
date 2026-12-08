import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {inspectScienceMatrix} from '../scripts/inspect-science-matrix.mjs'
const pack=JSON.parse(readFileSync(new URL('../content/staging/science-matrix-review.json',import.meta.url),'utf8'))
test('draft export preserves rows and never emits runtime edges',()=>{
 const report=inspectScienceMatrix(pack,new Set())
 assert.equal(report.rows,262)
 assert.equal(report.pairs,256)
 assert.equal(report.issues.filter(i=>i.kind==='quarantined').length,11)
 assert.equal(report.issues.filter(i=>i.kind==='unresolved-endpoint').length,262)
 assert.deepEqual(report.runtimeEdges,[])
})
test('rejects promotion, invalid relations and duplicate row IDs',()=>{
 for(const patch of [{status:'reviewed'},{relation:'invented'}]){
  assert.throws(()=>inspectScienceMatrix({...pack,rows:[{...pack.rows[0],...patch}]},new Set()))
 }
 assert.throws(()=>inspectScienceMatrix({...pack,rows:[pack.rows[0],pack.rows[0]]},new Set()))
})
