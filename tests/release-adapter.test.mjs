import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {adaptRelease} from '../.inquiry-test/release-adapter.js'
import {release} from '../.inquiry-test/content.js'
const raw=JSON.parse(readFileSync(new URL('../content/staging/math-v1.json',import.meta.url),'utf8'))
test('draft snapshot rejected',()=>assert.throws(()=>adaptRelease(raw,[])))
test('empty release has no recommendations',()=>assert.equal(adaptRelease(release(raw),[]).offerings.length,0))
test('approved fixture needs explicit depth and terms',()=>{
 const s=structuredClone(raw),o=s.offerings.find(o=>o.conceptId==='math:N64'&&o.band==='6-9')
 o.status='approved';s.concepts.find(c=>c.id===o.conceptId).status='approved'
 const v=release(s)
 assert.equal(adaptRelease(v,[]).offerings.length,0)
 assert.equal(adaptRelease(v,[{id:o.id,depth:'relationships',terms:['fraction']}]).offerings[0].id,o.id)
})
