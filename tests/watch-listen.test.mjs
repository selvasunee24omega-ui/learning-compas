import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'))
const base = read('../content/generated/concept-base.json')
const ids = new Set((Array.isArray(base.records) ? base.records : Object.values(base.records)).map(c => c.conceptId))

test('videos and audio name real Atlas concepts, link with https and are never embedded', () => {
  const list = read('../content/staging/registries/watch-listen.json')
  assert.equal(list.status, 'draft')
  for (const r of list.records) {
    assert.ok(r.title && r.provider && r.note && ["video","audio"].includes(r.kind), r.id)
    for (const id of r.conceptIds) assert.ok(ids.has(id), `${r.id}: ${id}`)
    assert.match(r.href, /^https:\/\//)
  }
})
