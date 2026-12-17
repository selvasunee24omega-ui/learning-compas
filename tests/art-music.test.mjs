import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'))
const base = read('../content/generated/concept-base.json')
const ids = new Set((Array.isArray(base.records) ? base.records : Object.values(base.records)).map(c => c.conceptId))

test('art and music candidates name real Atlas concepts and keep the founder note', () => {
  const list = read('../content/staging/registries/art-music.json')
  assert.equal(list.status, 'draft')
  for (const r of list.records) {
    assert.ok(r.work && r.kind && r.note, r.id)
    for (const id of r.conceptIds) assert.ok(ids.has(id), `${r.id}: ${id}`)
    if (r.href) assert.match(r.href, /^https:\/\//)
  }
})
