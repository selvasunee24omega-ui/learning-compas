import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'))

test('drafted words and society questions name real concepts and stay out of relationships and self-inquiry', () => {
  const base = read('../content/generated/concept-base.json').records
  const ids = new Set(base.map(c => c.conceptId))
  const drafts = read('../content/staging/domain-concept-drafts.json')
  assert.equal(drafts.status, 'draft')
  for (const r of drafts.records) {
    assert.ok(ids.has(r.conceptId), r.conceptId)
    assert.ok(!/^(relationships|self-inquiry):/.test(r.conceptId), 'safeguarded domain: ' + r.conceptId)
    assert.ok(r.vocabulary.length >= 3, r.conceptId)
    for (const q of r.questions ?? []) assert.match(q, /^[A-Z][^?!]*\?$/, r.conceptId + ': ' + q)
  }
  for (const p of ['language:', 'society:', 'practical-life:'])
    assert.ok(base.filter(c => c.conceptId.startsWith(p)).every(c => c.vocabulary.terms.length), p + ' vocabulary')
  assert.ok(base.filter(c => c.conceptId.startsWith('society:')).every(c => c.questions.length >= 3), 'society questions')
})
