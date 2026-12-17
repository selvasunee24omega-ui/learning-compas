import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'))
const base = read('../content/generated/concept-base.json')
const ids = new Set((Array.isArray(base.records) ? base.records : Object.values(base.records)).map(c => c.conceptId))

test('domain books: complete drafts mapped only to real Atlas concepts', () => {
  const list = read('../content/staging/registries/domain-books.json')
  assert.equal(list.status, 'draft')
  assert.equal(new Set(list.records.map(r => r.title)).size, list.records.length)
  for (const r of list.records) {
    for (const k of ['title', 'by', 'themes']) assert.ok(r[k]?.trim(), `${r.title}: ${k}`)
    assert.ok(r.conceptIds.length && r.conceptIds.every(id => ids.has(id)), r.title)
  }
})

test('scenarios do not lean on one favourite example', () => {
  const list = read('../content/staging/registries/problems.json').records
  assert.ok(list.filter(r => /dragonfl/i.test(JSON.stringify(r))).length <= 3)
})
