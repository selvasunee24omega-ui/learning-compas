import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const repo = JSON.parse(readFileSync(new URL('../content/generated/book-repository.json', import.meta.url), 'utf8'))
const base = JSON.parse(readFileSync(new URL('../content/generated/concept-base.json', import.meta.url), 'utf8'))
const ids = new Set((Array.isArray(base.records) ? base.records : Object.values(base.records)).map(c => c.conceptId))

test('the Notion book repository stays a set of discovery candidates', () => {
  assert.match(repo.status, /not approved for families/)
  assert.ok(repo.records.length > 500)
})

test('every repository book linked to a concept names a real Atlas concept', () => {
  const linked = repo.records.filter(r => r.conceptIds)
  assert.ok(linked.length > 150)
  for (const r of linked) for (const id of r.conceptIds) assert.ok(ids.has(id), id)
  assert.ok(linked.some(r => r.conceptIds.some(id => id.startsWith('science:'))), 'science concepts are linked')
})

test('repository links are https only and records have titles', () => {
  for (const r of repo.records) {
    assert.ok(r.title && r.title.length <= 90, r.title)
    if (r.href) assert.match(r.href, /^https:\/\//)
  }
})
