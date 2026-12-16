// Library: what the family saved from their wonders to look at later (founder, 16 Dec 2026).
// Founder direction: the page holds saved items only, laid out as shelves by type (Books, Music and sound,
// Pictures), each a row of covers that moves sideways. Covers come from Open Library or The Met where they
// invite it (founder preview); otherwise a plain coloured card. Browser-local, like the rest of the prototype.
import { useRef } from 'react'
import { BookOpen, ChevronLeft, ChevronRight, ExternalLink, Image, Music, Trash2 } from 'lucide-react'
import { metImage, openLibraryCover, useCover } from './covers'
import { removeSaved, useSaved, type Saved, type SavedKind } from './saved-later'

const shelves: { kind: SavedKind; title: string; icon: typeof BookOpen; empty: string }[] = [
  { kind: 'book', title: 'Books', icon: BookOpen, empty: 'Books you bookmark in a wonder’s reading list will stand here.' },
  { kind: 'music', title: 'Music and sound', icon: Music, empty: 'Music and recordings you bookmark under Art & Music will wait here.' },
  { kind: 'picture', title: 'Pictures', icon: Image, empty: 'Paintings, prints and photographs you bookmark will hang here.' },
]

function Art({ item }: { item: Saved }) {
  const isBook = item.kind === 'book'
  const cover = useCover(isBook ? 'ol:' + item.title + '|' + (item.by ?? '') : 'met:' + (item.href ?? ''),
    () => isBook ? openLibraryCover(item.title, item.by) : metImage(item.href), isBook || Boolean(item.href))
  const Icon = isBook ? BookOpen : item.kind === 'music' ? Music : Image
  return <div className={'shelf-art shelf-art-' + item.kind}>
    {cover ? <img src={cover.img} alt="" loading="lazy" onError={e => { e.currentTarget.hidden = true }}/>
      : <span className="shelf-plain" aria-hidden="true"><Icon size={26}/>{isBook && <span>{item.title}</span>}</span>}
    {cover && <small className="shelf-credit">{cover.credit}</small>}
  </div>
}

function Shelf({ kind, title, icon: Icon, empty, items }: (typeof shelves)[number] & { items: Saved[] }) {
  const row = useRef<HTMLUListElement>(null)
  const move = (dir: number) => row.current?.scrollBy({ left: dir * row.current.clientWidth * 0.8, behavior: 'smooth' })
  return <section className="shelf" aria-labelledby={'shelf-' + kind}>
    <div className="shelf-head">
      <h2 id={'shelf-' + kind}><Icon size={20} aria-hidden="true"/> {title} <span className="step-hint">{items.length}</span></h2>
      {items.length > 2 && <div className="shelf-nav">
        <button type="button" aria-label={'Scroll ' + title + ' back'} onClick={() => move(-1)}><ChevronLeft size={20}/></button>
        <button type="button" aria-label={'Scroll ' + title + ' on'} onClick={() => move(1)}><ChevronRight size={20}/></button>
      </div>}
    </div>
    {items.length ? <ul className="shelf-row" ref={row} tabIndex={0} aria-label={title}
      onKeyDown={e => { if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1) }}>
      {items.map(s => <li key={s.id} className="shelf-item">
        <Art item={s}/>
        <strong>{s.title}</strong>
        {s.by && <span className="shelf-by">{s.by}</span>}
        {s.wonder && <span className="shelf-from">From: {s.wonder}</span>}
        <div className="shelf-actions">
          {s.href ? <a className="text-link" href={s.href} target="_blank" rel="noopener noreferrer">Open <ExternalLink size={14}/></a>
            : kind === 'book' ? <span className="shelf-from">At a library or bookshop</span> : <span/>}
          <button type="button" className="read-keep" aria-label={'Remove from Library: ' + s.title} onClick={() => removeSaved(s.id)}><Trash2 size={18}/></button>
        </div>
      </li>)}
    </ul> : <p className="shelf-empty">{empty}</p>}
  </section>
}

export function SavedLibrary() {
  const saved = useSaved()
  return <div className="shelves">
    {!saved.length && <p className="step-hint">Nothing saved yet. When a book, a piece of music or a picture catches your eye in a wonder, tap its bookmark and it will wait here for another day.</p>}
    {shelves.map(s => <Shelf key={s.kind} {...s} items={saved.filter(x => x.kind === s.kind)}/>)}
  </div>
}
