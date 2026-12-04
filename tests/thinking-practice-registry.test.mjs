import test from 'node:test'
import assert from 'node:assert/strict'
import { practices } from '../.inquiry-test/thinking-practices.js'
import { practiceRegistry } from '../.inquiry-test/thinking-practice-registry.js'
test('registry covers existing practice IDs and all 58 approved branches', () => {
  assert.deepEqual(Object.keys(practiceRegistry).sort(), Object.keys(practices).sort())
  const ids = []
  for (const [id, entry] of Object.entries(practiceRegistry)) {
    for (const field of ['purpose','trigger','readiness','nonUse']) assert.ok(entry[field].trim())
    for (const branch of entry.branches) {
      assert.ok(branch.id.startsWith(id + ':'))
      assert.ok(branch.label.trim())
      ids.push(branch.id)
    }
  }
  assert.equal(ids.length,58)
  assert.equal(new Set(ids).size,ids.length)
})
