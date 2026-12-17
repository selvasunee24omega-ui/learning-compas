// "Save for later": books, music and pictures a family keeps from a wonder to look at another day (founder, 16 Dec 2026).
// Browser-local only, like the rest of the prototype. Replaces the earlier title-only reading shelf
// ('llc.readingShelf'), whose titles are carried over as books.
import { useEffect, useState } from 'react'

export type SavedKind = 'book' | 'music' | 'picture' | 'video'
export type Saved = { id: string; kind: SavedKind; title: string; by?: string; href?: string; wonder?: string; savedAt: string }
const KEY = 'llc.savedLater', OLD = 'llc.readingShelf', EVENT = 'llc-saved-later'

export const savedId = (kind: SavedKind, title: string) => (kind + '|' + title).toLowerCase()

export function readSaved(): Saved[] {
  try {
    const now = localStorage.getItem(KEY)
    if (now) return JSON.parse(now)
    const old: string[] = JSON.parse(localStorage.getItem(OLD) ?? '[]')
    return old.map(title => ({ id: savedId('book', title), kind: 'book' as const, title, savedAt: '' }))
  } catch { return [] }
}
function write(items: Saved[]) {
  try { localStorage.setItem(KEY, JSON.stringify(items)) } catch { /* kept for this visit only */ }
  window.dispatchEvent(new Event(EVENT))
}
/** Adds the item, or removes it if it is already saved. */
export function toggleSaved(item: Omit<Saved, 'id' | 'savedAt'>): void {
  const items = readSaved(), id = savedId(item.kind, item.title)
  write(items.some(s => s.id === id) ? items.filter(s => s.id !== id) : [{ ...item, id, savedAt: new Date().toISOString() }, ...items])
}
export function removeSaved(id: string): void { write(readSaved().filter(s => s.id !== id)) }

export function useSaved(): Saved[] {
  const [items, setItems] = useState(readSaved)
  useEffect(() => {
    const sync = () => setItems(readSaved())
    window.addEventListener(EVENT, sync); window.addEventListener('storage', sync)
    return () => { window.removeEventListener(EVENT, sync); window.removeEventListener('storage', sync) }
  }, [])
  return items
}
