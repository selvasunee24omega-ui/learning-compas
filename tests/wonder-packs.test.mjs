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

test('the bat page answers bat questions and leaves cricket bats alone', async () => {
  const { readFileSync } = await import('node:fs')
  const pack = JSON.parse(readFileSync(new URL('../content/staging/packs/bats-night.json', import.meta.url), 'utf8'))
  const words = t => t.toLowerCase().replace(/[^a-z\s']/g, ' ').split(/\s+/).filter(Boolean)
  const reaches = q => pack.matchTerms.some(t => (' ' + words(q).join(' ') + ' ').includes(' ' + words(t).join(' ') + ' '))
  for (const q of ['Is it true that bats are blind?', 'How do bats see in the dark?', 'Are bats birds?', 'Why do bats hang upside down?', 'What do flying foxes eat?', 'Is a bat a bird?']) assert.ok(reaches(q), q)
  for (const q of ['What is a cricket bat made of?', 'How heavy is my bat?', 'Where is my bat?']) assert.ok(!reaches(q), q)
  assert.match(pack.safety, /never touch/i)
  assert.match(pack.safety, /15 minutes/)
})

test('the round Earth page answers shape and falling-off questions, not every question about the Earth', async () => {
  const { readFileSync } = await import('node:fs')
  const pack = JSON.parse(readFileSync(new URL('../content/staging/packs/round-earth.json', import.meta.url), 'utf8'))
  const words = t => t.toLowerCase().replace(/[^a-z\s']/g, ' ').split(/\s+/).filter(Boolean)
  const reaches = q => pack.matchTerms.some(t => (' ' + words(q).join(' ') + ' ').includes(' ' + words(t).join(' ') + ' '))
  for (const q of ['Is the earth round?', 'Is it true that the Earth is round?', 'Is the earth flat?', "Why don't we fall off the Earth?", 'Why are planets round?', 'How do we know the world is round?', 'Why does the Earth look flat?']) assert.ok(reaches(q), q)
  for (const q of ['Why does the earth spin?', 'What is inside the Earth?', 'Why do we have earthworms?', 'Why are balls round?']) assert.ok(!reaches(q), q)
  assert.match(pack.safety, /never look straight at the sun/i)
})
