import test from 'node:test'
import assert from 'node:assert/strict'
import { checkAll, checkPack } from '../scripts/wonder-pack-check.mjs'

test('every wonder pack meets the founder requirements', () => {
  const results = checkAll()
  assert.ok(results.length >= 1, 'at least the dragonfly pack exists')
  for (const r of results) assert.deepEqual(r.errors, [], r.file)
})

test('a pack missing required parts is refused', () => {
  const errors = checkPack({ schema: 'llc.wonder-pack/1', id: 'x', label: 'X', status: 'draft', matchTerms: ['x'], tags: ['a'], questions: [] }, 'draft')
  assert.ok(errors.some(e => e.startsWith('Guide me questions')))
  assert.ok(errors.includes('inner (Inner Compass) is required'))
})

test('reviewed packs need a named reviewer and date', () => {
  const errors = checkPack({ status: 'reviewed', provenance: { source: 's', draftedBy: 'd', reviewer: null, reviewedOn: null } }, 'reviewed')
  assert.ok(errors.some(e => e.startsWith('reviewed packs need')))
})
