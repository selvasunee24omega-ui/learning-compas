import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {stage,release} from '../.inquiry-test/content.js'
const snapshot=JSON.parse(readFileSync(new URL('../content/staging/science-concepts-v1.json',import.meta.url),'utf8'))
test('science registry conforms to existing schema and remains unreleased',()=>{
 const s=stage(snapshot)
 assert.equal(s.concepts.length,137)
 assert.equal(new Set(s.concepts.map(c=>c.id)).size,137)
 assert.ok(s.concepts.every(c=>c.status==='draft'&&c.id.startsWith('science:SCI-')))
 assert.deepEqual(release(s).concepts,[])
 assert.deepEqual(release(s).edges,[])
 assert.deepEqual(release(s).offerings,[])
})

test('matrix reconciliation preserves counts and excludes hard prerequisites',()=>{
 const s=stage(snapshot)
 const report=JSON.parse(readFileSync(new URL('../content/staging/science-matrix-reconciliation.json',import.meta.url),'utf8'))
 assert.equal(s.edges.length,212)
 assert.equal(report.cross.length,14)
 assert.equal(report.held.length,36)
 assert.equal(s.edges.length+report.cross.length+report.held.length,262)
 assert.ok(s.edges.every(e=>e.status==='draft'&&e.type!=='requires_for'))
})
