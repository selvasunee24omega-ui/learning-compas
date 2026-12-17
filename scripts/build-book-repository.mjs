// The founder's Notion "Book & Reading Repository — Ages 6–9 Discovery Candidates v0.1" (page
// 436ff1fabf1881ed9ae3de8dd821cd1e), exported to content/staging/notion-book-repository.md, turned into
// searchable records: content/generated/book-repository.json. Every record stays a discovery candidate
// (edition, ISBN, rights and fit pending, as the page says); nothing here is approved for families.
// Maths rows that name an Atlas maths concept (N/A/G/M/D/L/R/X + two digits) are linked to that concept.
import { readFileSync, writeFileSync } from 'node:fs'

const text = readFileSync(new URL('../content/staging/notion-book-repository.md', import.meta.url), 'utf8')
const base = JSON.parse(readFileSync(new URL('../content/generated/concept-base.json', import.meta.url), 'utf8'))
const concepts = Array.isArray(base.records) ? base.records : Object.values(base.records)
const known = new Set(concepts.map(c => c.conceptId))
// History rows name the Atlas H2.1 label exactly ("Historical chronology"); they link to the concept with that label.
const historyByLabel = new Map(concepts.filter(c => c.conceptId.startsWith('history:')).map(c => [c.label.toLowerCase(), c.conceptId]))

const links = s => [...s.matchAll(/\]\((https:\/\/[^)\s]+)\)/g)].map(m => m[1]).concat([...s.matchAll(/(?<![(\[])(https:\/\/[^\s|)\]]+)/g)].map(m => m[1]))
const plain = s => s.replace(/\[([^\]]*)\]\((https?:[^)]+)\)/g, '$1').replace(/\*\*/g, '').replace(/<[^>]+>/g, '').trim()
const splitTitle = s => {                                   // "Title — Author" or "Title by Author"
  const m = s.split(/\s+—\s+/)
  return m.length > 1 ? { title: m[0].trim(), by: m.slice(1).join(' — ').trim() } : { title: s.trim() }
}
const skip = /^(direct book gap|title|book|resource|concept|id|source|—|-|)$/i
const records = []
const seenTitles = new Map()
let section = '', sub = ''
for (const raw of text.split('\n')) {
  const line = raw.trim()
  const h = line.match(/^(#{2,4})\s+(.*)/)
  if (h) { if (h[1] === '##') { section = plain(h[2]); sub = '' } else sub = plain(h[2]); continue }
  if (line.startsWith('|')) {
    const cells = line.split('|').slice(1, -1).map(c => c.trim())
    if (!cells.length || cells.every(c => /^:?-{2,}:?$/.test(c))) continue
    const first = plain(cells[0])
    if (skip.test(first) || /^(concept id|title|resource|book|source|id)$/i.test(first)) continue
    // History rows: position | exact Atlas label | 6–9 offering (E/O/-) | resource lead; books are 'Title — Author' parts.
    // Language rows: CAND-LAN-nnn | exact label | lead. Leads without an author (collections, toolkits) stay in Notion.
    const lan = first.match(/^CAND-LAN-(\d{3})$/)
    const historyId = /^\d{1,3}$/.test(first) ? historyByLabel.get(plain(cells[1] ?? '').toLowerCase()) : undefined
    if (historyId || lan) {
      const conceptId = historyId ?? 'language:CAND-LAN-' + lan[1]
      if (historyId && plain(cells[2] ?? '') === '-') continue
      const lead = plain(cells[historyId ? 3 : 2] ?? '')
      for (const part of lead.split(/\s*;\s*/)) {
        // A later row may name a book already given with its author ('A Street Through Time (related)').
        const again = seenTitles.get(part.replace(/\s*\([^)]*\)/g, '').trim().toLowerCase())
        if (again) { records.push({ ...again, themes: plain(cells[1] ?? ''), conceptId: known.has(conceptId) ? conceptId : undefined, related: /\(related/i.test(part) || undefined }); continue }
        if (!part.includes(' — ') || /gap|unresolved|pending\)?$/i.test(part.split(' — ')[0])) continue
        const related = /\((related[^)]*|[^)]*analogy[^)]*|[^)]*precursor[^)]*)\)/i.test(part) || undefined
        const { title, by } = splitTitle(part.replace(/\s*\([^)]*\)/g, ''))
        if (!title || !by || /^[a-z]/.test(by)) continue                     // 'related identity precursor', 'exact child edition pending'
        seenTitles.set(title.toLowerCase(), { title, by: by.split(/,\s*/)[0], section, sub })
        records.push({ title, by: by.split(/,\s*/)[0], themes: plain(cells[1] ?? ''), conceptId: known.has(conceptId) ? conceptId : undefined, related, section, sub })
      }
      continue
    }
    // Concept-mapped rows: maths (N/A/G/M/D/L/R/X + two digits) and science (SCI-XX-nnn); several books may share a cell.
    const math = first.match(/^([NAGMDLRX])(\d{2})$/)
    const sci = first.match(/^(SCI-[A-Z]{2}-\d{3})$/)
    if (math || sci) {
      const conceptId = math ? 'math:' + math[1] + math[2] : 'science:' + sci[1]
      for (const raw of plain(cells[2] ?? '').split(/\s*;\s*/)) {
        const book = raw.trim()
        if (!book || /book gap|^direct|^\(|precursor only\)$/i.test(book) && !book.includes(' — ')) continue
        if (/direct (comprehensive )?(book )?gap/i.test(book)) continue
        const related = /\((related|[^)]*precursor[^)]*|[^)]*coverage pending[^)]*)\)/i.test(book) || undefined
        const { title, by } = splitTitle(book.replace(/\s*\([^)]*\)\s*$/g, '').replace(/\s*\([^)]*\)\s*$/g, ''))
        if (!title) continue
        records.push({ title, by, themes: plain(cells[1] ?? ''), activity: plain(cells[3] ?? ''), conceptId: known.has(conceptId) ? conceptId : undefined, related, section, sub })
      }
      continue
    }
    const href = links(cells.join(' | ')).find(u => !/notion\.(so|com)/.test(u))
    const head = splitTitle(first)
    if (!head.title || head.title.length > 140 || /^https?:/.test(head.title)) {
      if (href) records.push({ title: plain(cells[0]).replace(/^https?:\/\/\S+$/, '') || href, href, themes: cells.slice(1).map(plain).join(' · '), section, sub })
      continue
    }
    const second = plain(cells[1] ?? '')
    const byLike = !head.by && second && second.length < 80 && !/https?:/.test(second) && !/(book|video|audio|film|guide|picture|living|reference|scientific|poem|graphic|series|app|game|site|open|free)/i.test(second) ? second : undefined
    records.push({ title: head.title, by: head.by ?? byLike, kind: byLike ? undefined : second || undefined, themes: cells.slice(byLike ? 2 : 2).map(plain).filter(Boolean).join(' · '), href, section, sub })
    continue
  }
  const b = line.match(/^[-*]\s+(.*)/)
  if (b) {
    let body = plain(b[1])
    const id = body.match(/^(BR-[A-Z]?\d+)\s+—\s+/)
    if (id) body = body.slice(id[0].length)
    if (/^\d{1,2} \w{3} \d{4}/.test(body) || body.length > 200) continue        // dated news notes and long prose stay in Notion
    const href = links(b[1]).find(u => !/notion\.(so|com)/.test(u))
    if (!body.includes(' — ') && !href) continue
    const { title, by } = splitTitle(body.replace(/^https?:\/\/\S+\s*—\s*/, ''))
    if (!title || /^https?:/.test(title)) continue
    records.push({ id: id?.[1], title, by: by && by.length < 120 ? by : undefined, themes: by && by.length >= 120 ? by : undefined, href, section, sub })
  }
}
// Geography crosswalk: books listed as 'Title — Author (topics)'. The founder gave topics, not concept IDs, so each topic
// word that names an Atlas geography label is linked here (drafted by Claude; marked geoTopicMatch for review).
const geoTopics = [[/\bmap symbols?\b|\bsymbols\b/, 'E11'], [/\bmaps?\b|\bglobes?\b|cartograph/, 'E10'], [/spatial scale|\bscale\b/, 'O27'],
  [/navigation|direction/, 'E09'], [/landscape|landform|geolog/, 'E12'], [/population|proportion/, 'O37'], [/\btrade\b/, 'O22'],
  [/water access/, 'O43'], [/cultural diversity|cultures|children's lives|daily lives|countries/, 'E17'], [/urban/, 'O20'], [/\bearth\b/, 'E06']]
{
  const i = text.indexOf('## Geography, cartography and human geography'), j = text.indexOf('\n## ', i + 5)
  const body = i < 0 ? '' : plain(text.slice(i, j).split('Digital routes')[0])
  for (const m of body.matchAll(/([A-Z][^;:]*?)\s+—\s+([^;(]+?)\s*\(([^)]*)\)/g)) {
    const [, title, by, topics] = m
    if (/unresolved|search only/i.test(topics + by)) continue
    const ids = [...new Set(geoTopics.filter(([re]) => re.test(topics.toLowerCase())).map(([, k]) => 'history:H2.2-' + k))].filter(id => known.has(id))
    for (const conceptId of ids) records.push({ title: title.replace(/^.*?:\s*/, '').trim(), by: by.trim(), themes: topics, conceptId, geoTopicMatch: true, section: 'Geography, cartography and human geography — provisional resource crosswalk' })
  }
}
// Books the founder named on the Knowledge Atlas domain curation pages (17 Dec 2026); see the registry's own note.
records.push(...JSON.parse(readFileSync(new URL('../content/staging/registries/domain-books.json', import.meta.url), 'utf8')).records)
// One record per title and author; keep the richest.
const byKey = new Map()
for (const r of records) {
  r.conceptIds ??= r.conceptId ? [r.conceptId] : []
  delete r.conceptId
  if (/unresolved|unverified title|do not publish/i.test((r.by ?? '') + ' ' + r.title)) continue     // leads the founder has not resolved
  const k = (r.title + '|' + (r.by ?? '')).toLowerCase().replace(/[^a-z0-9|]+/g, ' ').trim()
  const prev = byKey.get(k)
  if (!prev) byKey.set(k, r)
  else byKey.set(k, { ...prev, ...Object.fromEntries(Object.entries(r).filter(([, v]) => v)), themes: [...new Set([prev.themes, r.themes].filter(Boolean))].join(' · ') || undefined, conceptIds: [...new Set([...(prev.conceptIds ?? []), ...(r.conceptIds ?? [])])] })
}
// Prose fragments and bare links that the table parser picked up as titles stay in Notion.
const isTitle = r => r.title && r.title.length <= 90 && !/https?:|\bsame\b|^[a-z]/.test(r.title) && !/[.;]$/.test(r.title)
const out = [...byKey.values()].filter(isTitle).map((r, i) => ({ id: r.id ?? 'NB-' + String(i + 1).padStart(4, '0'), ...r }))
writeFileSync(new URL('../content/generated/book-repository.json', import.meta.url), JSON.stringify({
  source: 'Notion — Book & Reading Repository — Ages 6–9 Discovery Candidates v0.1 (436ff1fabf1881ed9ae3de8dd821cd1e), exported 16 Dec 2026',
  status: 'discovery candidates: edition, ISBN, rights and developmental fit pending; not approved for families',
  records: out,
}) + '\n')
for (const r of out) if (!r.conceptIds.length) delete r.conceptIds
const linked = out.filter(r => r.conceptIds)
const count = p => new Set(linked.flatMap(r => r.conceptIds).filter(id => id.startsWith(p))).size
console.log('book repository:', out.length, 'records;', linked.length, 'linked to', count('math:'), 'maths,', count('science:'), 'science,', count('history:'), 'history and', count('language:'), 'language concepts;', out.filter(r => r.href).length, 'with links')
