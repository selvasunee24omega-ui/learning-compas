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
