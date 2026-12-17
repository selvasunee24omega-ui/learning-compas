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
    // Pilot encounters are not in the Atlas file; tests/domain-inquiry.test.mjs proves a question reaches them.
    for (const id of g.conceptIds) assert.ok(ids.has(id) || id.startsWith('encounter:'), `${g.id}: ${id}`)
  }
})

test('games carry no scores, winners or timers', () => {
  const list = read('../content/staging/registries/games.json')
  for (const g of list.records) assert.doesNotMatch([g.how, g.gentler, g.further, g.note].join(' '), /\b(points|scores?|winners?|timers?|\d+ seconds)\b/i, g.id)
})

test('every pile has enough distinct cards of the right shape', () => {
  const list = read('../content/staging/registries/games.json')
  for (const g of list.records) {
    if (g.deck === 'none') { assert.equal(g.cards, undefined, g.id); continue }
    assert.ok(['secret', 'four', 'lean', 'turns', 'reveal', 'plain'].includes(g.deck), g.id)
    assert.ok(g.cards.length >= 10, `${g.id}: ${g.cards.length} cards`)
    assert.equal(new Set(g.cards.map(c => c.t + (c.list ?? []).join())).size, g.cards.length, g.id)
    for (const c of g.cards) {
      if (g.deck === 'secret') assert.ok(c.t && c.list.length === 3, g.id)
      else if (g.deck === 'four') assert.equal(c.list.length, 4, g.id)
      else assert.ok(c.t, g.id)
      if (g.deck === 'reveal') assert.ok(c.more, `${g.id}: ${c.t}`)
    }
  }
})
