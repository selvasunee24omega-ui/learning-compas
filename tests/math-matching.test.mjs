import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveMention } from '../.inquiry-test/question-led/conceptMention.js'

const concepts = [
  { conceptId: 'math:N41', label: 'Equal groups', terms: [], aliases: ['groups of', 'rows of', 'equal groups'] },
  { conceptId: 'math:D07', label: 'Tally and frequency', terms: [], aliases: ['tally', 'keep a tally'] },
  { conceptId: 'science:bird', label: 'Birds', terms: ['bird'] },
]
const top = q => { const m = resolveMention(q, concepts); return m.kind === 'resolved' ? m.match.conceptId : m.kind }

test('a counted "groups of" or "rows of" names equal groups', () => {
  assert.equal(top('How many laddoos in 3 groups of 4?'), 'math:N41')
  assert.equal(top('How many chairs in five rows of six?'), 'math:N41')
})
test('"groups" without a count stays generic', () => {
  assert.equal(top('Why do birds fly in groups?'), 'science:bird')
})
test('keeping a tally outranks the thing being counted', () => {
  assert.equal(top('How do we keep a tally of birds?'), 'math:D07')
})
