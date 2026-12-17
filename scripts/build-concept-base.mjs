// Builds one "concept base" record per canonical concept from the Notion knowledge already imported into
// content/staging (Master Knowledge Atlas registries, teaching records, inquiry and vocabulary registries,
// relationship edges, everyday aliases, founder encounter sets). A wonder pack then only adds what the registries
// do not hold (Inner Compass invitations, reading, projects, illustrations) on top of its concept base.
// Output: content/generated/concept-base.json (draft: founder preview only, like every staged source).
// Usage: node scripts/build-concept-base.mjs
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const read = file => JSON.parse(fs.readFileSync(path.join(root, 'content/staging', file), 'utf8'))
const exists = file => fs.existsSync(path.join(root, 'content/staging', file))
const base = new Map()
const get = (id, label, domain) => {
  if (!base.has(id)) base.set(id, { conceptId: id, label, domain, status: 'draft', aliases: [], questions: [], vocabulary: { terms: [] }, supports: [], supportedBy: [], sources: [] })
  const b = base.get(id); if (label && !b.label) b.label = label; if (domain && !b.domain) b.domain = domain
  return b
}
const add = (list, value) => { if (value && !list.includes(value)) list.push(value) }
const addQuestion = (b, text, from) => { if (text && !b.questions.some(q => q.text === text)) b.questions.push({ text, from }) }

// Science: concepts, teaching records, edges
const science = read('science-concepts-v1.json')
for (const c of science.concepts) get(c.id, c.label, 'Physical world & science / Nature & living systems')
for (const r of read('science-teaching-records-v1.json').records) {
  const b = get(r.conceptId, r.label), f = r.fields
  Object.assign(b, { understanding: f.Understanding, encounter: f.Encounter, guidance: f['Guidance and practice'], evidence: f['Observable evidence'], misconception: f.Misconception, transfer: f.Transfer })
  add(b.sources, r.source)
}
// Math: concepts, the 6–9 offering target, edges
const math = read('math-v1.json')
for (const c of math.concepts) get(c.id, c.label, 'Mathematics & patterns')
for (const o of math.offerings.filter(o => o.band === '6-9')) { const b = get(o.conceptId); b.offering69 = o.target; b.triage69 = o.triage }
// Claude's drafted names, key words and questions for the essential 6–9 maths concepts (founder review pending).
if (exists('math-concept-drafts.json')) for (const r of read('math-concept-drafts.json').records) {
  const b = get(r.conceptId)
  if (r.name) { b.material = b.label; b.label = r.name }
  for (const t of r.vocabulary) add(b.vocabulary.terms, t)
  for (const q of r.questions) addQuestion(b, q, 'Maths questions drafted by Claude (founder review pending)')
}
// Claude's drafted key words (language, society, practical life) and society questions (founder review pending).
if (exists('domain-concept-drafts.json')) for (const r of read('domain-concept-drafts.json').records) {
  const b = get(r.conceptId)
  for (const t of r.vocabulary) add(b.vocabulary.terms, t)
  for (const q of r.questions ?? []) addQuestion(b, q, 'Questions drafted by Claude (founder review pending)')
}
for (const e of [...science.edges, ...math.edges].filter(e => e.type === 'supports')) {
  if (!base.has(e.from) || !base.has(e.to)) continue
  add(get(e.to).supportedBy, e.from); add(get(e.from).supports, e.to)
}
// Inquiry questions and vocabulary
for (const r of read('science-inquiry-consolidated-v1.json').records) {
  const b = get(r.conceptId)
  for (const q of r.questions ?? []) addQuestion(b, q.text, 'Science inquiry registry')
  for (const t of r.vocabulary ?? []) add(b.vocabulary.terms, t)
}
for (const r of read('science-parent-vocabulary-consolidated-v1.json').records ?? []) {
  const b = get(r.conceptId)
  for (const t of [...(r.disciplinary ?? []), ...(r.descriptive ?? [])]) add(b.vocabulary.terms, t)
  if (r.conversationExample && !b.vocabulary.example) b.vocabulary.example = r.conversationExample
}
for (const r of read('notion-inquiry-registry.json').records) {
  const b = get(r.conceptId, r.label)
  addQuestion(b, r.question, r.page); if (r.vocabulary?.word) { add(b.vocabulary.terms, r.vocabulary.word); b.vocabulary.example ??= r.vocabulary.example }
  add(b.sources, r.source)
}
// Other twelve-domain registries
const domainFiles = [
  ['notion-history-6-9.json', 'History, geography & culture'], ['notion-society-6-9.json', 'Society, ethics & service'],
  ['notion-making-6-9.json', 'Making & technology'], ['notion-language-6-9.json', 'Language & literature'],
  ['rel-inr-lif-question-candidates.json', 'Relationships, self-inquiry & practical life'],
  ['language-question-candidates.json', 'Language & literature'],
]
for (const [file, domain] of domainFiles) {
  if (!exists(file)) continue
  for (const r of read(file).records ?? []) {
    if (!r.conceptId) continue
    const b = get(r.conceptId, r.label, domain)
    b.understanding ??= r.knowledge ?? r.definition ?? r.intention
    b.encounter ??= r.invitation ?? r.offering ?? r.model
    b.guidance ??= r.instruction
    b.evidence ??= r.evidence ?? r.practice
    b.misconception ??= r.misconception
    b.transfer ??= r.transfer
    b.safety ??= r.safety
    b.readiness ??= r.readiness
    for (const q of r.questions ?? []) addQuestion(b, typeof q === 'string' ? q : q.text, file)
    // Vocabulary the registries already hold: history 'vocabulary', making 'terms'; a making golden inquiry is a question.
    const vocab = [r.vocabulary, file === 'notion-making-6-9.json' ? r.terms : undefined].flat().filter(v => typeof v === 'string')
    for (const v of vocab) for (const t of v.split(/\s*[;,]\s*/)) if (t && t.length < 40) add(b.vocabulary.terms, t)
    addQuestion(b, r.goldenInquiry, file)
    addQuestion(b, r.parentPrompt, file)
    for (const a of [...(r.aliases ?? []), ...(r.terms ?? [])]) add(b.aliases, a)
    add(b.sources, r.source)
  }
}
// Everyday aliases and founder encounter question sets (attached concepts only)
if (exists('everyday-alias-candidates.json')) for (const r of read('everyday-alias-candidates.json').records) for (const a of r.aliases ?? []) if (base.has(r.conceptId)) add(get(r.conceptId).aliases, a)
for (const r of read('founder-encounter-candidates.json').records) {
  if (!r.attachTo || !base.has(r.attachTo)) continue
  const b = get(r.attachTo)
  for (const t of r.terms ?? []) add(b.aliases, t)
  for (const q of r.questions ?? []) addQuestion(b, q.text, r.label)
  if (r.answer) b.answer ??= r.answer
  if (r.representation) b.representation ??= r.representation
}
// Cross-domain relationships the founder's matrices name (LLC-88 existing knowledge matrix, LLC-45 pilot edges): 'related'.
const resolve = raw => {
  if (base.has(raw)) return [raw]
  if (/^SCI-/.test(raw)) return base.has('science:' + raw) ? ['science:' + raw] : []
  if (/^[NAGMDLRX]\d{2}$/.test(raw)) return base.has('math:' + raw) ? ['math:' + raw] : []
  const m = raw.match(/^CAND-([A-Z]{3})-\d{3}$/)
  if (m) return [...base.keys()].filter(id => id.split(':')[1]?.startsWith(raw)).slice(0, 2)
  return []
}
const relate = (a, b, why) => { for (const x of resolve(a)) for (const y of resolve(b)) if (x !== y) {
  const bx = get(x), by = get(y); bx.related ??= []; by.related ??= []
  if (!bx.related.some(r => r.id === y)) bx.related.push({ id: y, why }); if (!by.related.some(r => r.id === x)) by.related.push({ id: x, why })
} }
if (exists('llc88-existing-knowledge-matrix.json')) for (const e of read('llc88-existing-knowledge-matrix.json').edges ?? []) relate(e.from, e.to, e.rationale)
if (exists('llc45-pilot-matrix-edge-review.json')) for (const e of read('llc45-pilot-matrix-edge-review.json').edges ?? []) relate(e.from, e.to, e.rationale)
// Resolve labels for relationships
for (const b of base.values()) {
  b.supports = b.supports.map(id => ({ id, label: base.get(id)?.label ?? id }))
  b.supportedBy = b.supportedBy.map(id => ({ id, label: base.get(id)?.label ?? id }))
  if (b.related) b.related = b.related.map(r => ({ ...r, label: base.get(r.id)?.label ?? r.id }))
}

const records = [...base.values()].sort((a, b) => a.conceptId.localeCompare(b.conceptId))
const out = { version: 1, status: 'draft', builtFrom: 'content/staging (Notion knowledge imports)', note: 'Generated by scripts/build-concept-base.mjs; do not edit by hand.', records }
fs.mkdirSync(path.join(root, 'content/generated'), { recursive: true })
fs.writeFileSync(path.join(root, 'content/generated/concept-base.json'), JSON.stringify(out) + '\n')
const has = k => records.filter(r => r[k] || (Array.isArray(r[k]) && r[k].length)).length
console.log(`${records.length} concepts · understanding ${has('understanding')} · misconception ${has('misconception')} · encounter ${has('encounter')} · evidence ${has('evidence')} · questions ${records.filter(r => r.questions.length).length} · vocabulary ${records.filter(r => r.vocabulary.terms.length).length} · relationships ${records.filter(r => r.supports.length || r.supportedBy.length).length} · 6–9 offering ${has('offering69')}`)
