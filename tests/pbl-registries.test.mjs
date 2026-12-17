import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'))
const base = read('../content/generated/concept-base.json')
const ids = new Set((Array.isArray(base.records) ? base.records : Object.values(base.records)).map(c => c.conceptId))

for (const [file, fields] of [['problems', ['situation', 'investigate', 'tryIdeas', 'connects']], ['projects', ['question', 'disciplines']]]) {
  test(`${file} registry: draft, unique ids, real Atlas concepts, required fields`, () => {
    const reg = read(`../content/staging/registries/${file}.json`)
    assert.equal(reg.status, 'draft')
    const seen = new Set()
    for (const r of reg.records) {
      assert.ok(!seen.has(r.id), r.id); seen.add(r.id)
      assert.ok(r.conceptIds.length, r.id)
      for (const id of r.conceptIds) assert.ok(ids.has(id) || id.startsWith('encounter:'), `${r.id}: ${id} is not in the Atlas`)
      for (const f of fields) assert.ok(r[f]?.length, `${r.id}: ${f}`)
      assert.ok(r.provenance && r.author, r.id)
    }
  })
}
