import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'))
const math = read('../content/staging/math-v1.json')
const ids = new Set(math.concepts.map(c => c.id))

test('maths question sets attach to real maths concepts and stay drafts', () => {
  const sets = read('../content/staging/math-question-sets.json')
  for (const r of sets.records) {
    assert.equal(r.status, 'draft')
    assert.ok(ids.has(r.attachTo), r.attachTo)
    assert.ok(r.answer && r.tryTogether, r.id)
    assert.ok(r.questions.length >= 4, r.id)
    assert.equal(r.questions.filter(q => q.start).length, 1, r.id)
    for (const q of r.questions) assert.match(q.text, /^[A-Z][^?!]*\?$/, q.text)
  }
})
