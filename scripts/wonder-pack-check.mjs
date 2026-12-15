// Checks every wonder pack (schema llc.wonder-pack/1) against the founder's requirements
// ("Every Wonder: Experience Requirements", 15 Dec 2026). Usage: node scripts/wonder-pack-check.mjs
// Exits non-zero on any error. Reviewed packs (content/packs) must also carry a named reviewer and review date.
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const dirs = [['content/packs', 'reviewed'], ['content/staging/packs', 'draft']]
const blockedHosts = /etsy|nationalgeographic|pinterest|substack|instagram|facebook|wisconsin|nhm\.ac|futurezone|dtnext|republica/i
const illustrations = path.join(root, 'public/illustrations')
const conceptBaseFile = path.join(root, 'content/generated/concept-base.json')
const concepts = fs.existsSync(conceptBaseFile) ? new Map(JSON.parse(fs.readFileSync(conceptBaseFile, 'utf8')).records.map(r => [r.conceptId, r])) : new Map()

export function checkPack(pack, expectedStatus) {
  const errors = []
  const need = (ok, message) => { if (!ok) errors.push(message) }
  const count = (list, min, max, name) => need(Array.isArray(list) && list.length >= min && list.length <= max, `${name}: needs ${min}–${max}, has ${list?.length ?? 0}`)
  const text = value => typeof value === 'string' && value.trim().length > 0
  need(pack.schema === 'llc.wonder-pack/1', 'schema must be llc.wonder-pack/1')
  need(text(pack.id) && text(pack.label), 'id and label are required')
  need(pack.status === expectedStatus, `status must be "${expectedStatus}" in this folder`)
  count(pack.matchTerms, 1, 30, 'matchTerms')
  need(text(pack.conceptId) && concepts.has(pack.conceptId), `conceptId must name a canonical concept in the Knowledge Atlas base: ${pack.conceptId}`)
  count(pack.tags, 2, 4, 'tags')
  count(pack.questions, 4, 7, 'Guide me questions')
  need(text(pack.inBrief), 'inBrief (For you summary) is required')
  need(text(pack.essential), 'essential understanding is required')
  count(pack.subtopics, 5, 8, 'subtopics')
  pack.subtopics?.forEach((t, i) => need(text(t.title) && text(t.body) && ['founder', 'claude'].includes(t.author), `subtopic ${i + 1} needs title, body and author`))
  count(pack.misconceptions, 2, 4, 'misconceptions')
  pack.misconceptions?.forEach((m, i) => need(text(m.idea) && text(m.actually), `misconception ${i + 1} needs idea and actually`))
  count(pack.beyond, 3, 5, 'beyond the immediate wonder')
  count(pack.references, 2, 10, 'scientific references')
  count(pack.reading, 1, 8, 'reading groups')
  const links = [...(pack.references ?? []).map(r => r.href), ...(pack.reading ?? []).flatMap(g => g.items.map(i => i.href)).filter(Boolean)]
  links.forEach(href => { need(/^https:\/\//.test(href), `link must be https: ${href}`); need(!blockedHosts.test(href), `link host not cleared for use: ${href}`) })
  const images = (pack.discover?.stages ?? []).map(s => s.image)
  images.forEach(image => need(fs.existsSync(path.join(illustrations, image)), `illustration missing: public/illustrations/${image}`))
  if (pack.discover) { count(pack.discover.stages, 3, 6, 'discover stages'); pack.discover.stages.forEach((s, i) => need(text(s.alt) && text(s.question) && text(s.explanation), `stage ${i + 1} needs alt text, question and explanation`)) }
  if (pack.inner) { count(pack.inner.invitations, 6, 6, 'Inner Compass invitations'); pack.inner.invitations.forEach((v, i) => { count(v.questions, 1, 3, `Inner Compass invitation ${i + 1} questions`); need(text(v.forParent), `Inner Compass invitation ${i + 1} needs a For the parent note`) }) }
  else errors.push('inner (Inner Compass) is required')
  if (pack.connections) { count(pack.connections.hub, 4, 6, 'connections hub'); count(pack.connections.disciplines, 6, 11, 'disciplines'); count(pack.connections.projects, 2, 3, 'interdisciplinary projects') }
  else errors.push('connections (Learning connections) is required')
  need(pack.provenance && text(pack.provenance.source) && text(pack.provenance.draftedBy), 'provenance.source and provenance.draftedBy are required')
  if (expectedStatus === 'reviewed') need(text(pack.provenance?.reviewer) && /^\d{4}-\d{2}-\d{2}$/.test(pack.provenance?.reviewedOn ?? ''), 'reviewed packs need provenance.reviewer and reviewedOn (YYYY-MM-DD)')
  return errors
}

export function checkAll() {
  const results = []
  const ids = new Set()
  for (const [dir, status] of dirs) {
    const full = path.join(root, dir)
    if (!fs.existsSync(full)) continue
    for (const file of fs.readdirSync(full).filter(f => f.endsWith('.json')).sort()) {
      let pack, errors
      try { pack = JSON.parse(fs.readFileSync(path.join(full, file), 'utf8')); errors = checkPack(pack, status) } catch (e) { errors = ['not valid JSON: ' + e.message] }
      if (pack?.id) { if (ids.has(pack.id)) errors.push('duplicate id ' + pack.id); ids.add(pack.id) }
      results.push({ file: path.join(dir, file), errors })
    }
  }
  return results
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const results = checkAll()
  for (const r of results) console.log(r.errors.length ? `✗ ${r.file}\n  - ${r.errors.join('\n  - ')}` : `✓ ${r.file}`)
  console.log(`${results.length} pack(s), ${results.filter(r => r.errors.length).length} with errors`)
  process.exitCode = results.some(r => r.errors.length) ? 1 : 0
}
