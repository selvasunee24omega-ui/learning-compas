import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'))
const base = read('../content/generated/concept-base.json')
const ids = new Set((Array.isArray(base.records) ? base.records : Object.values(base.records)).map(c => c.conceptId))

test('games are complete, uniquely named drafts mapped only to real Atlas concepts', () => {
  const list = read('../content/staging/registries/games.json')
  assert.equal(list.status, 'draft')
  assert.equal(new Set(list.records.map(g => g.id)).size, list.records.length)
  assert.equal(new Set(list.records.map(g => g.title)).size, list.records.length)
  for (const g of list.records) {
    for (const key of ['title', 'group', 'invite', 'how', 'gentler', 'further']) assert.ok(g[key], `${g.id}: ${key}`)
    for (const id of g.conceptIds) assert.ok(ids.has(id), `${g.id}: ${id}`)
  }
})

test('games carry no scores, winners or timers', () => {
  const list = read('../content/staging/registries/games.json')
  for (const g of list.records) assert.doesNotMatch([g.how, g.gentler, g.further, g.note].join(' '), /\b(points|scores?|winners?|timers?|\d+ seconds)\b/i, g.id)
})
