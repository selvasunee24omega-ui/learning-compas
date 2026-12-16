// Library: what the family saved from their wonders to look at later (founder, 16 Dec 2026). A first, plain list in
// the existing field-journal styles; the Living Library itself is still to be designed with the founder.
import { BookOpen, ExternalLink, Image, Music, Trash2 } from 'lucide-react'
import { removeSaved, useSaved, type SavedKind } from './saved-later'

const groups: { kind: SavedKind; title: string; icon: typeof BookOpen }[] = [
  { kind: 'book', title: 'Books', icon: BookOpen }, { kind: 'music', title: 'Music and sound', icon: Music }, { kind: 'picture', title: 'Pictures', icon: Image },
]

export function SavedLibrary() {
  const saved = useSaved()
  if (!saved.length) return <div className="tool-card"><div className="tool-body"><p>Nothing saved yet. When a book, a piece of music or a picture catches your eye in a wonder, tap its bookmark and it will wait here for another day.</p></div></div>
  return <>{groups.map(({ kind, title, icon: Icon }) => {
    const items = saved.filter(s => s.kind === kind)
    if (!items.length) return null
    return <section key={kind} className="tool-card" aria-labelledby={'saved-' + kind}><div className="tool-body">
      <h2 id={'saved-' + kind} className="saved-heading"><Icon size={20} aria-hidden="true"/> {title} <span className="step-hint">{items.length}</span></h2>
      <ul className="tool-list stack-list">{items.map(s => <li key={s.id}>
        <div className="saved-row"><strong>{s.title}</strong>
          <button type="button" className="read-keep" aria-label={'Remove from Library: ' + s.title} onClick={() => removeSaved(s.id)}><Trash2 size={18}/></button></div>
        {s.by && <span>{s.by}</span>}
        {s.wonder && <span className="step-hint">From the wonder: {s.wonder}</span>}
        {s.href ? <a className="text-link" href={s.href} target="_blank" rel="noopener noreferrer">Open <ExternalLink size={14}/></a>
          : kind === 'book' && <span className="step-hint">Find it at a library or bookshop</span>}
      </li>)}</ul>
    </div></section>
  })}</>
}
