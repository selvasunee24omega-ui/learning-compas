// Games: a collection of spoken family games, and "Inspire me", which offers one of them (founder, 16 Dec 2026).
// Reuses existing page, row and button styles. Nothing is scored, timed or recorded.
import { useState } from 'react'
import { ChevronRight, Puzzle } from 'lucide-react'
import { games } from './pbl'

const anyExcept = (id?: string) => { const rest = games.filter(g => g.id !== id); return rest[Math.floor(Math.random() * rest.length)] }

export function Games({ selected }: { selected?: string }) {
  const [inspired, setInspired] = useState(() => anyExcept())
  if (!selected) return <>
    <header className="page-heading"><p className="eyebrow">Today</p><h1>Games to play together</h1><p>For the table, a walk or a wait. All you need is each other and what is around you.</p></header>
    <p><a className="text-link games-link" href="#games/inspire">Inspire me with one <ChevronRight size={16} aria-hidden="true"/></a></p>
    {[...new Set(games.map(g => g.group))].map(group => <section key={group} className="collection"><h2>{group}</h2>
      <div className="question-rows">{games.filter(g => g.group === group).map(g => <a key={g.id} className="question-row" href={'#games/' + g.id}>
        <Puzzle size={17} aria-hidden="true"/><span><strong>{g.title}</strong><br/><small className="step-hint">{g.invite}</small></span><ChevronRight size={17} aria-hidden="true"/></a>)}</div>
    </section>)}
  </>
  const game = selected === 'inspire' ? inspired : games.find(g => g.id === selected)
  if (!game) return <header className="page-heading"><p className="eyebrow">Games</p><h1>Game not found</h1><p><a className="text-link" href="#games">See all games</a></p></header>
  const another = () => { setInspired(anyExcept(game.id)); location.hash = 'games/inspire'; window.scrollTo(0, 0) }
  return <div className="game-page">
    <header className="page-heading" aria-live="polite"><p className="eyebrow">{selected === 'inspire' ? 'Inspire me' : game.group}</p><h1>{game.title}</h1><p>{game.how}</p></header>
    <p><strong>Gentler</strong><br/>{game.gentler}</p>
    <p><strong>Further</strong><br/>{game.further}</p>
    {game.note && <p className="step-hint">{game.note}</p>}
    <button type="button" className="continue-button" onClick={another}>Another game</button>
    <a className="text-link games-link" href="#games">See all games</a>
    {game.credit && <p className="step-hint">{game.credit}</p>}
  </div>
}
