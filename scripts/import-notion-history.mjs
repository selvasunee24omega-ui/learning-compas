// LLC-90: Domain 05 history and geography 6–9 specifications from verbatim Atlas snapshots into a staged draft file.
// Specs (H2.2), corrective instruction overlays and acceptance overlays (H2.2-R) are joined by spec key.
// Usage: node scripts/import-notion-history.mjs [--write | --check]
import {readFileSync, writeFileSync} from 'node:fs'

const dir = new URL('../content/source/notion/', import.meta.url)
const out = new URL('../content/staging/notion-history-6-9.json', import.meta.url)
const read = name => {
  const text = readFileSync(new URL(name, dir), 'utf8')
  const meta = Object.fromEntries(text.split('---')[1].trim().split('\n').map(l => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]))
  return {meta, body: text.split('---').slice(2).join('---')}
}
const errors = []
const strip = v => v.replace(/<\/?[a-z]+>/g, '').trim()
const specs = read('atlas-d05-h2.2-history-6-9.md')
const fields = {
  'Disciplinary intention': 'intention', 'Learning intention': 'intention', 'Readiness predicate': 'readiness', Readiness: 'readiness',
  Trigger: 'trigger', 'Invitation and materials': 'invitation', 'Small invitation / materials': 'invitation',
  'Explicit instruction': 'instruction', 'Explicit teaching': 'instruction', 'Inquiry and practice': 'practice', Transfer: 'transfer',
  'Misconception / method check': 'misconception', 'Misconception / safety': 'misconception',
  'Smallest parent prompt': 'parentPrompt', 'Parent-only smallest prompt': 'parentPrompt',
}
const blocks = specs.body.split(/\n### H2\.2-/).slice(1)
const records = blocks.map(block => {
  const [head, ...lines] = block.split('\n')
  const m = head.match(/^([EO]\d\d) — ([^(\n]+)/)
  const key = m?.[1], label = m?.[2].trim()
  const r = {key, label, offeringClass: key?.startsWith('E') ? 'essential' : 'optional'}
  for (const l of lines) {
    const f = l.match(/^- <b>([^<]+?):?<\/b>:?\s*(.*)$/)
    if (f && fields[f[1].replace(/:$/, '')]) r[fields[f[1].replace(/:$/, '')]] = strip(f[2])
  }
  const q = r.parentPrompt?.match(/[“"]([^”"]+)[”"]/)?.[1]?.trim()
  if (!q || !/^[A-Z][^!]*\?$/.test(q)) errors.push(`${key}: parent prompt is not a question: ${r.parentPrompt}`)
  r.parentPrompt = q
  for (const k of ['intention', 'readiness', 'invitation', 'instruction', 'transfer', 'misconception']) if (!r[k]) errors.push(`${key}: missing ${k}`)
  return r
})
const correction = new Map([...read('atlas-d05-h2.2-r-corrective.md').body.matchAll(/^- ([EO]\d\d) [^:]+: (.+)$/gm)].map(m => [m[1], m[2].trim()]))
const acceptance = new Map()
for (const m of read('atlas-d05-h2.2-r-acceptance.md').body.matchAll(/^- ([EO]\d\d)(?:\\+\||: )(.+)$/gm)) {
  const parts = m[2].split(/\\+\|/).length > 1 ? m[2].split(/\\+\|/) : m[2].split(/;\s*/)
  acceptance.set(m[1], {evidence: parts[0]?.trim(), guidance: parts[1]?.trim(), vocabulary: (parts[2] ?? '').split(',').map(w => w.trim().replace(/\.$/, '')).filter(Boolean), retrieval: parts[3]?.trim().replace(/\.$/, '')})
}
const seen = new Set()
for (const r of records) {
  if (seen.has(r.key)) errors.push(`duplicate ${r.key}`); seen.add(r.key)
  if (!correction.has(r.key)) errors.push(`${r.key}: no corrective overlay`)
  if (!acceptance.has(r.key)) errors.push(`${r.key}: no acceptance overlay`)
  else if (acceptance.get(r.key).vocabulary.length === 0) errors.push(`${r.key}: no vocabulary`)
}
if (records.length !== Number(specs.meta.expectedRows)) errors.push(`${records.length} specifications, page states ${specs.meta.expectedRows}`)
const staged = {status: 'draft', purpose: 'Domain 05 history and geography specifications for ages 6–9 from the Master Knowledge Atlas (H2.2, with H2.2-R corrective and acceptance overlays). Review-local spec keys, not canonical IDs; founder-lab draft preview only. The corrected instruction supersedes the original invitation.',
  edited: specs.meta.edited, source: specs.meta.source,
  records: records.map(r => ({conceptId: `history:H2.2-${r.key}`, idStatus: 'review-local', ...r, correctedInstruction: correction.get(r.key), ...acceptance.get(r.key), status: 'draft'}))}
const json = JSON.stringify(staged, null, 2) + '\n'
if (errors.length) { console.error(JSON.stringify({errors}, null, 2)); process.exit(1) }
if (process.argv[2] === '--write') { writeFileSync(out, json); if (readFileSync(out, 'utf8') !== json) throw Error('read-back mismatch') }
if (process.argv[2] === '--check' && readFileSync(out, 'utf8') !== json) { console.error('staged history file is stale: run --write'); process.exit(1) }
console.log(JSON.stringify({records: records.length, essential: records.filter(r => r.offeringClass === 'essential').length}))
