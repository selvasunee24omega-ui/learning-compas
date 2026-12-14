// LLC-90: Domain 07 practical making 6–9 from the verbatim Atlas D07 P1–P6 snapshot and a reviewed seed map.
// Each seed's definition must appear verbatim in the snapshot. Usage: node scripts/import-notion-making.mjs [--write | --check]
import {readFileSync, writeFileSync} from 'node:fs'

const snapshot = readFileSync(new URL('../content/source/notion/atlas-d07-p1-p6-making.md', import.meta.url), 'utf8')
const map = JSON.parse(readFileSync(new URL('../content/staging/making-seed-map.json', import.meta.url), 'utf8'))
const out = new URL('../content/staging/notion-making-6-9.json', import.meta.url)
const meta = Object.fromEntries(snapshot.split('---')[1].trim().split('\n').map(l => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]))
const errors = []
const slug = l => l.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '')
const seen = new Set()
for (const s of Object.values(map.sections)) if (!snapshot.includes(s.offering)) errors.push(`offering not in snapshot: ${s.offering}`)
for (const g of Object.values(map.goldenInquiries)) {
  if (!snapshot.includes(g.atlas)) errors.push(`golden inquiry not verbatim in snapshot: ${g.atlas}`)
  if (!/^[A-Z][^?!]*\?$/.test(g.question)) errors.push(`golden question shape: ${g.question}`)
}
const records = map.seeds.map(([section, label, definition, terms]) => {
  const id = `making:${section}-${slug(label)}`
  if (seen.has(id)) errors.push(`duplicate ${id}`); seen.add(id)
  if (!snapshot.includes(definition)) errors.push(`${id}: definition not verbatim in snapshot: ${definition}`)
  if (!map.sections[section]) errors.push(`${id}: unknown section ${section}`)
  const golden = map.goldenInquiries[`${section}:${label}`]?.question
  return {conceptId: id, idStatus: 'review-local', label: label[0].toUpperCase() + label.slice(1), section, anchor: map.sections[section]?.anchor,
    definition, terms, offering: map.sections[section]?.offering, safety: map.sections[section]?.safety, ...(golden ? {goldenInquiry: golden} : {}), status: 'draft'}
})
const staged = {status: 'draft', purpose: 'Domain 07 practical making for ages 6–9: Atlas D07 P1–P3 explanatory seeds as draft concepts (review-local IDs, not canonical; founder-lab draft preview only).',
  edited: meta.edited, source: meta.source, records}
const json = JSON.stringify(staged, null, 2) + '\n'
if (errors.length) { console.error(JSON.stringify({errors}, null, 2)); process.exit(1) }
if (process.argv[2] === '--write') { writeFileSync(out, json); if (readFileSync(out, 'utf8') !== json) throw Error('read-back mismatch') }
if (process.argv[2] === '--check' && readFileSync(out, 'utf8') !== json) { console.error('staged making file is stale: run --write'); process.exit(1) }
console.log(JSON.stringify({records: records.length, golden: records.filter(r => r.goldenInquiry).length}))
