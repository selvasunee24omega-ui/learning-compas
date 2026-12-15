// Notion inquiry registry import (LLC-90).
// Reads page snapshots in content/source/notion/*.md (front matter + the page's 8-column table rows,
// copied verbatim from Notion) and writes content/staging/notion-inquiry-registry.json as draft records.
//   node scripts/import-notion-registry.mjs            dry run: validate and report, write nothing
//   node scripts/import-notion-registry.mjs --write    validate, write, then read back and compare
//   node scripts/import-notion-registry.mjs --check    fail if the staged file differs from the snapshots
// No new canonical IDs, no approval: every record is status "draft" with its source page.
import {readFileSync, readdirSync, writeFileSync, existsSync} from 'node:fs'

const dir = new URL('../content/source/notion/', import.meta.url)
const out = new URL('../content/staging/notion-inquiry-registry.json', import.meta.url)
const mode = process.argv.includes('--write') ? 'write' : process.argv.includes('--check') ? 'check' : 'dry-run'

function parseSnapshot(name, text) {
  const fm = text.match(/^---\n([\s\S]*?)\n---\n/)
  if (!fm) throw Error(`${name}: missing front matter`)
  const meta = Object.fromEntries(fm[1].split('\n').map(l => l.split(/:\s(.*)/s).slice(0, 2)))
  for (const k of ['page', 'source', 'expectedRows', 'status']) if (!meta[k]) throw Error(`${name}: front matter needs ${k}`)
  const body = text.slice(fm[0].length)
  // keyFormat 'subkey' (default): first cell is an Atlas subkey such as ART-SUB-001-01.
  // keyFormat 'parent-branch': first cell is a 2- or 3-digit suffix of an existing parent (parentPrefix, e.g.
  // CAND-MUS) and the concept cell is a review-local branch label. The record ID combines both and is
  // marked review-local: it is not a canonical concept ID.
  const parentBranch = meta.keyFormat === 'parent-branch'
  if (parentBranch && !meta.parentPrefix) throw Error(`${name}: parent-branch format needs parentPrefix`)
  const rowKey = parentBranch ? /^\|\s*\d{2,3}\s*\|/ : /^\|\s*[A-Z]+-SUB-\d{3}-\d{2}\s*\|/
  const rows = body.split('\n').filter(l => rowKey.test(l))
  const notes = body.split('\n').filter(l => l.trim() && !l.startsWith('|')).join(' ').trim()
  const errors = []
  const records = rows.map((line, i) => {
    const cells = line.split('|').slice(1, -1).map(c => c.trim())
    if (cells.length !== 8) { errors.push(`${name} row ${i + 1}: expected 8 cells, got ${cells.length}`); return null }
    const [key, label, ltp, context, question, word, meaning, example] = cells
    if (!/^(0[1-9]|1[01])$/.test(ltp)) errors.push(`${key}: practice "${ltp}" is not LTP 01–11`)
    if (!/^[A-Z][^?!]*\?$/.test(question)) errors.push(`${key}: question must be one sentence ending with "?"`)
    if (question.split(/\s+/).length > 14) errors.push(`${key}: question longer than 14 words`)
    for (const [field, value] of Object.entries({label, context, word, meaning, example})) if (!value) errors.push(`${key}: empty ${field}`)
    const domain = meta.domain ?? 'art'
    const slug = label.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    const conceptId = parentBranch ? `${domain}:${meta.parentPrefix}-${key}/${slug}` : `${domain}:${key}`
    return {conceptId, idStatus: parentBranch ? 'review-local' : 'atlas-subkey', parent: parentBranch ? `${meta.parentPrefix}-${key}` : undefined,
      label, practice: 'LTP-' + ltp, context, question,
      vocabulary: {word, meaning, example}, status: 'draft', source: meta.source, page: meta.page}
  }).filter(Boolean)
  if (records.length !== Number(meta.expectedRows)) errors.push(`${name}: ${records.length} rows, page states ${meta.expectedRows}`)
  return {meta, records, notes, errors}
}

// Registry snapshots are named after their R2.2 page; Atlas snapshots (atlas-*) have their own importers.
const files = readdirSync(dir).filter(f => f.endsWith('.md') && f.startsWith('r2.2-')).sort()
const parsed = files.map(f => parseSnapshot(f, readFileSync(new URL(f, dir), 'utf8')))
const records = parsed.flatMap(p => p.records)
const errors = parsed.flatMap(p => p.errors)
const seen = new Map()
for (const r of records) { if (seen.has(r.conceptId)) errors.push(`duplicate ${r.conceptId} in ${seen.get(r.conceptId)} and ${r.page}`); seen.set(r.conceptId, r.page) }
const staged = {
  status: 'draft',
  purpose: 'Authored inquiry questions imported from Notion registries for founder draft preview. Not approved; no new canonical IDs.',
  pages: parsed.map(p => ({page: p.meta.page, source: p.meta.source, edited: p.meta.edited, rows: p.records.length, sharedGuidance: p.notes})),
  records,
}
const json = JSON.stringify(staged, null, 2) + '\n'
const summary = {mode, pages: files.length, records: records.length, practices: records.reduce((a, r) => (a[r.practice] = (a[r.practice] ?? 0) + 1, a), {}), errors}
if (errors.length) { console.error(JSON.stringify(summary, null, 2)); process.exit(1) }
if (mode === 'write') {
  writeFileSync(out, json)
  if (readFileSync(out, 'utf8') !== json) { console.error('read-back mismatch'); process.exit(1) }
}
if (mode === 'check' && (!existsSync(out) || readFileSync(out, 'utf8') !== json)) { console.error('staged registry is out of date: run with --write'); process.exit(1) }
console.log(JSON.stringify(summary, null, 2))
