import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'))
const sources = new Map(read('../content/staging/registries/sources.json').records.map(s => [s.id, s]))
const base = read('../content/generated/concept-base.json')
const ids = new Set((Array.isArray(base.records) ? base.records : Object.values(base.records)).map(c => c.conceptId))

test('resources link only to sources that allow linking, on their own sites', () => {
  for (const r of read('../content/staging/registries/resources.json').records) {
    const s = sources.get(r.source)
    assert.ok(s, `${r.id}: unknown source ${r.source}`)
    assert.ok(s.linkAllowed, `${r.id}: ${s.name} does not allow linking without permission`)
    const host = new URL(r.href).hostname.replace(/^www\./, '')
    assert.equal(new URL(r.href).protocol, 'https:', r.id)
    assert.ok(s.hosts.some(h => host === h || host.endsWith('.' + h)), `${r.id}: ${host} is not ${s.name}'s site`)
    for (const id of r.conceptIds) assert.ok(ids.has(id), `${r.id}: ${id}`)
    assert.ok(r.about.length > 20 && r.title, r.id)
  }
})
