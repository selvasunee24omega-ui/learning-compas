// LLC-90: Domain 11 society 6–9 review specifications (Atlas social sciences R3, with R4 evidence pointers)
// from a verbatim snapshot into a staged draft file. Usage: node scripts/import-notion-society.mjs [--write | --check]
import {readFileSync, writeFileSync} from 'node:fs'

const file = new URL('../content/source/notion/atlas-d11-r3-society-6-9.md', import.meta.url)
const out = new URL('../content/staging/notion-society-6-9.json', import.meta.url)
const text = readFileSync(file, 'utf8')
const meta = Object.fromEntries(text.split('---')[1].trim().split('\n').map(l => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]))
const errors = []
const r3 = text.slice(text.indexOf('## Social sciences R3'), text.indexOf('## R4 batch 7'))
const rows = r3.split('\n').filter(l => /^\| [A-Z][^|]+ \| [EO] \|/.test(l)).map(l => l.split('|').slice(1, -1).map(c => c.trim()))
const evidence = new Map([...text.matchAll(/^- ([A-Z][^:]+): (R4 batch \d)/gm)].map(m => [m[1].trim(), m[2]]))
// Atlas R1 ownership: psychology and philosophy are cross-domain with D12 self-inquiry; politics, economics and sociology are D11.
const strand = l => ['Perception', 'Attention', 'Memory', 'Learning', 'Motivation', 'Emotion', 'Human development', 'Social influence'].includes(l) ? 'psychology'
  : ['Inference', 'Testimony', 'Counterexample', 'Moral reasoning', 'Justice'].includes(l) ? 'philosophy and ethics'
  : ['Scarcity', 'Money functions', 'Opportunity cost', 'Resource allocation'].includes(l) ? 'economics'
  : ['Social norms', 'Social roles', 'Socialization'].includes(l) ? 'sociology' : 'politics and civics'
const slug = l => l.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '')
const seen = new Set()
const records = rows.map(([label, cls, knowledge, invitation, misconception, observable]) => {
  if (seen.has(label)) errors.push(`duplicate ${label}`); seen.add(label)
  for (const [n, v] of Object.entries({knowledge, invitation, misconception, observable})) if (!v) errors.push(`${label}: empty ${n}`)
  if (!evidence.has(label)) errors.push(`${label}: no R4 evidence pointer`)
  return {conceptId: `society:R3-${slug(label)}`, idStatus: 'review-local', label, strand: strand(label),
    offeringClass: cls === 'E' ? 'essential' : 'optional', knowledge, invitation, misconception, observable,
    evidencePointer: evidence.get(label), status: 'draft'}
})
if (records.length !== Number(meta.expectedRows)) errors.push(`${records.length} rows, page states ${meta.expectedRows}`)
const staged = {status: 'draft', purpose: 'Domain 11 society 6–9 review specifications from the Master Knowledge Atlas (social sciences R3; R4 evidence pointers). Original drafts, not externally validated factual records; review-local IDs; founder-lab draft preview only.',
  edited: meta.edited, source: meta.source,
  safeguards: 'All examples fictional or voluntary; no profiling, personal data, scoring or forced reflection. Never ask about or label anyone\'s citizenship, beliefs or family circumstances. Politics stays even-handed.', records}
const json = JSON.stringify(staged, null, 2) + '\n'
if (errors.length) { console.error(JSON.stringify({errors}, null, 2)); process.exit(1) }
if (process.argv[2] === '--write') { writeFileSync(out, json); if (readFileSync(out, 'utf8') !== json) throw Error('read-back mismatch') }
if (process.argv[2] === '--check' && readFileSync(out, 'utf8') !== json) { console.error('staged society file is stale: run --write'); process.exit(1) }
console.log(JSON.stringify({records: records.length, essential: records.filter(r => r.offeringClass === 'essential').length}))
