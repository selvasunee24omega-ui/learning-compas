import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'))
const math = read('../content/staging/math-v1.json')
const essential = new Set(math.offerings.filter(o => o.band === '6-9' && o.triage === 'E').map(o => o.conceptId))

test('every essential 6–9 maths concept has drafted key words and three single questions', () => {
  const drafts = read('../content/staging/math-concept-drafts.json')
  assert.equal(drafts.status, 'draft')
  const ids = new Set(drafts.records.map(r => r.conceptId))
  for (const id of essential) assert.ok(ids.has(id), 'missing ' + id)
  for (const r of drafts.records) {
    assert.ok(essential.has(r.conceptId), 'not essential: ' + r.conceptId)
    assert.ok(r.vocabulary.length >= 3, r.conceptId)
    assert.equal(r.questions.length, 3, r.conceptId)
    for (const q of r.questions) assert.match(q, /^[A-Z][^?!]*\?$/, r.conceptId + ': ' + q)
  }
})

test('the concept base carries the drafted names and questions', () => {
  const base = read('../content/generated/concept-base.json').records
  const fs = base.find(c => c.conceptId === 'math:N58')
  assert.equal(fs.label, 'Fractions')
  assert.ok(fs.questions.length >= 3 && fs.vocabulary.terms.includes('half'))
  const withQuestions = base.filter(c => essential.has(c.conceptId) && c.questions.length).length
  assert.equal(withQuestions, essential.size)
})
