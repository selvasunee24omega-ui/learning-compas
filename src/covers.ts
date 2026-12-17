// Small pictures for books and artworks, shown only where the source invites it (founder decision, 16 Dec 2026):
// - Book covers: Open Library asks sites to show covers from covers.openlibrary.org, with a courtesy link back.
//   Covers are looked up by cover ID (not rate-limited); a cover shows only when the found book's title and author match.
// - Artworks: The Met's public-domain images (Open Access, CC0), shown only when The Met marks the object public domain.
// Nothing is copied into the app. Lookups send only a book title and author, or a Met object number; no family data.
// Where the browser blocks other sites (the Claude preview does), nothing shows and the plain card stays.
import { useEffect, useState } from 'react'

export type Cover = { img: string; href: string; credit: string }
type Cache = Record<string, Cover | null>
const KEY = 'llc.covers'
const load = (): Cache => { try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') } catch { return {} } }
const save = (c: Cache) => { try { localStorage.setItem(KEY, JSON.stringify(c)) } catch { /* storage may be unavailable */ } }
const memory: Cache = load()

export const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/^(the|a|an) /, '').replace(/[^a-z0-9]+/g, ' ').trim()
/** A found Open Library record counts only if its title matches ours and it names one of our author's surnames. */
export function sameBook(want: { title: string; by?: string }, doc: { title?: string; author_name?: string[] }): boolean {
  if (!doc.title || norm(doc.title) !== norm(want.title)) return false
  if (!want.by) return true
  const surnames = want.by.split(/,| and |&/).map(p => p.trim().split(/\s+/).pop()!.toLowerCase()).filter(w => w.length > 2)
  const authors = (doc.author_name ?? []).join(' ').toLowerCase()
  return surnames.some(s => authors.includes(norm(s)))
}

async function getJson(url: string, ms = 6000): Promise<any> {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms)
  try { const r = await fetch(url, { signal: ctl.signal }); return r.ok ? await r.json() : null } catch { return null } finally { clearTimeout(t) }
}

export async function openLibraryCover(title: string, by?: string): Promise<Cover | null> {
  const q = new URLSearchParams({ title, limit: '5', fields: 'key,title,author_name,cover_i' })
  if (by) q.set('author', by.split(/,| and |&/)[0].trim())
  const data = await getJson('https://openlibrary.org/search.json?' + q)
  const doc = (data?.docs ?? []).find((d: any) => d.cover_i && sameBook({ title, by }, d))
  return doc ? { img: `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg?default=false`, href: 'https://openlibrary.org' + doc.key, credit: 'Open Library' } : null
}

export const metObjectId = (href?: string) => href?.match(/^https:\/\/www\.metmuseum\.org\/art\/collection\/search\/(\d+)/)?.[1]
export async function metImage(href?: string): Promise<Cover | null> {
  const id = metObjectId(href)
  if (!id) return null
  const o = await getJson('https://collectionapi.metmuseum.org/public/collection/v1/objects/' + id)
  return o?.isPublicDomain && o.primaryImageSmall ? { img: o.primaryImageSmall, href: href!, credit: 'The Met · public domain' } : null
}

/** The cover for one item, cached in this browser; null while unknown or when none is found. */
export function useCover(key: string, find: () => Promise<Cover | null>, enabled = true): Cover | null {
  const [cover, setCover] = useState<Cover | null>(memory[key] ?? null)
  useEffect(() => {
    if (!enabled || key in memory) { setCover(memory[key] ?? null); return }
    let live = true
    find().then(c => { memory[key] = c; save(memory); if (live) setCover(c) })
    return () => { live = false }
  }, [key, enabled])
  return cover
}
