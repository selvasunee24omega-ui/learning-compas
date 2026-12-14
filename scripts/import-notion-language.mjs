// LLC-90: Domain 04 language 6–9 offerings from verbatim Atlas snapshots into a staged draft file.
// Usage: node scripts/import-notion-language.mjs [--write | --check]
import {readFileSync, writeFileSync} from 'node:fs'

const dir = new URL('../content/source/notion/', import.meta.url)
const out = new URL('../content/staging/notion-language-6-9.json', import.meta.url)
const read = name => {
  const text = readFileSync(new URL(name, dir), 'utf8')
  const meta = Object.fromEntries(text.split('---')[1].trim().split('\n').map(l => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]))
  const rows = text.split('\n').filter(l => /^\|\s*0\d\d\s*\|/.test(l)).map(l => l.split('|').slice(1, -1).map(c => c.trim()))
  return {meta, rows, text}
}
const errors = []
const labels = read('atlas-d04-language-candidates.md')
const offerings = read('atlas-d04-l2.3-language-6-9.md')
for (const f of [labels, offerings]) if (f.rows.length !== Number(f.meta.expectedRows)) errors.push(`${f.meta.page}: ${f.rows.length} rows, page states ${f.meta.expectedRows}`)
const label = new Map(labels.rows.map(([key, name, definition]) => [key, {name, definition}]))
const safeguards = offerings.text.split('### Shared safeguards')[1]?.trim() ?? ''
const seen = new Set()
const records = offerings.rows.map(cells => {
  if (cells.length !== 8) errors.push(`row ${cells[0]}: ${cells.length} cells, expected 8`)
  const [key, cls, existing, readiness, model, transfer, evidence, sources] = cells
  if (seen.has(key)) errors.push(`duplicate key ${key}`); seen.add(key)
  if (!label.has(key)) errors.push(`CAND-LAN-${key} has no Atlas label`)
  if (!['E', 'O'].includes(cls)) errors.push(`row ${key}: class ${cls}`)
  for (const [n, v] of Object.entries({readiness, model, transfer, evidence})) if (!v) errors.push(`row ${key}: empty ${n}`)
  return {conceptId: `language:CAND-LAN-${key}`, idStatus: 'review-local', label: label.get(key)?.name ?? '', definition: label.get(key)?.definition ?? '',
    band: '6-9', offeringClass: cls === 'E' ? 'essential' : 'optional', existingRecord: existing, readiness, model, transfer, evidence,
    sourceKeys: sources, status: 'draft', source: offerings.meta.source}
})
const staged = {status: 'draft', purpose: 'Domain 04 language offerings for ages 6–9 from the Master Knowledge Atlas (L2.3). Review-local CAND-LAN keys; not canonical IDs; founder-lab draft preview only.',
  pages: [labels.meta.page, offerings.meta.page], edited: offerings.meta.edited, safeguards, records}
const json = JSON.stringify(staged, null, 2) + '\n'
const mode = process.argv[2]
if (errors.length) { console.error(JSON.stringify({errors}, null, 2)); process.exit(1) }
if (mode === '--write') { writeFileSync(out, json); if (readFileSync(out, 'utf8') !== json) throw Error('read-back mismatch') }
if (mode === '--check' && readFileSync(out, 'utf8') !== json) { console.error('staged language file is stale: run --write'); process.exit(1) }
console.log(JSON.stringify({records: records.length, essential: records.filter(r => r.offeringClass === 'essential').length, errors}))
