// Games: shelves of spoken family games, and "Inspire me", which offers one of them (founder, 16 Dec 2026).
// A game opens as a pile of cards to draw from, so the family always has something to begin with. Nothing is
// scored, timed or recorded. Cards and fresh cards: see game-cards.ts.
import { useEffect, useRef, useState } from 'react'
import { ArrowLeftRight, Blocks, BookOpen, Bot, CloudSun, Coins, Dices, Ellipsis, Grid2x2, ListChecks, Pencil, PieChart, Plus, Ruler, Triangle, Earth, Camera, ChevronLeft, ChevronRight, CircleHelp, CookingPot, DoorOpen, Ear, Eye, Footprints, Hand, Heart, Languages, Layers, MessageCircle, Moon, Newspaper, Puzzle, Quote, Scale, Search, Shapes, Sparkles, Thermometer, Users, Volume2, Waypoints, type LucideIcon } from 'lucide-react'
import { games, type Game, type GameCard } from './pbl'
import { claudeSample } from './live-wonder'
import { freshCards, shuffle, writeCards } from './game-cards'

const tones: Record<string, string> = {
  'Words and describing': 'words', 'Stories': 'stories', 'Noticing and reasoning': 'noticing', 'Fact, judgment and fairness': 'fact',
  'Listening and sound': 'listening', 'Our languages': 'languages', 'Heart to heart': 'heart',
  'Playing with numbers': 'numbers', 'Shapes and space': 'shapes', 'Patterns and proof': 'patterns', 'Everyday maths': 'everyday',
}
const icons: Record<string, LucideIcon> = {
  'GAME-001': Puzzle, 'GAME-002': Quote, 'GAME-003': Blocks, 'GAME-004': Thermometer, 'GAME-005': Footprints, 'GAME-006': DoorOpen, 'GAME-007': CircleHelp,
  'GAME-008': Eye, 'GAME-009': Shapes, 'GAME-010': Bot, 'GAME-011': Earth, 'GAME-012': Search, 'GAME-013': Moon, 'GAME-014': CookingPot,
  'GAME-015': ArrowLeftRight, 'GAME-016': Volume2, 'GAME-017': Ear, 'GAME-018': Languages, 'GAME-019': Languages, 'GAME-020': MessageCircle, 'GAME-021': Heart,
  'GAME-022': Scale, 'GAME-023': Camera, 'GAME-024': Users, 'GAME-025': Waypoints, 'GAME-026': Newspaper, 'GAME-027': Hand,
  'GAME-028': Dices, 'GAME-029': Grid2x2, 'GAME-030': Plus, 'GAME-031': CircleHelp, 'GAME-032': MessageCircle, 'GAME-033': BookOpen, 'GAME-034': Hand,
  'GAME-035': Pencil, 'GAME-036': Triangle, 'GAME-037': Ellipsis, 'GAME-038': ListChecks, 'GAME-039': Ruler, 'GAME-040': Coins, 'GAME-041': CloudSun, 'GAME-042': PieChart,
}
const toneOf = (g: Game) => 'tone-' + (tones[g.group] ?? 'words')
const anyExcept = (id?: string) => { const rest = games.filter(g => g.id !== id); return rest[Math.floor(Math.random() * rest.length)] }

function GameShelf({ group }: { group: string }) {
  const row = useRef<HTMLUListElement>(null)
  const list = games.filter(g => g.group === group)
  const move = (dir: number) => row.current?.scrollBy({ left: dir * row.current.clientWidth * 0.8, behavior: 'smooth' })
  return <section className="shelf" aria-label={group}>
    <div className="shelf-head"><h2>{group}</h2>
      {list.length > 2 && <div className="shelf-nav">
        <button type="button" aria-label={'Scroll ' + group + ' back'} onClick={() => move(-1)}><ChevronLeft size={20}/></button>
        <button type="button" aria-label={'Scroll ' + group + ' on'} onClick={() => move(1)}><ChevronRight size={20}/></button>
      </div>}
    </div>
    <ul className="shelf-row" ref={row}>{list.map(g => { const Icon = icons[g.id] ?? Puzzle
      return <li key={g.id} className={'game-tile ' + toneOf(g)}><a href={'#games/' + g.id}><Icon size={40} strokeWidth={1.5} aria-hidden="true"/><strong>{g.title}</strong><span>{g.invite}</span></a></li> })}</ul>
  </section>
}

/** Groups of dots laid out like the faces of a dice. The total is not read out, since finding it is the game. */
const spots: Record<number, number[]> = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] }
const DotGroups = ({ sizes }: { sizes: number[] }) => <div className="game-dots" role="img" aria-label={'Groups of dots: ' + sizes.join(', ')}>
  {sizes.map((n, i) => <svg key={i} viewBox="0 0 30 30" aria-hidden="true">{(spots[n] ?? []).map(p => <circle key={p} cx={5 + ((p - 1) % 3) * 10} cy={5 + Math.floor((p - 1) / 3) * 10} r="4"/>)}</svg>)}</div>

function Face({ game, card }: { game: Game; card: GameCard }) {
  const [shown, setShown] = useState(false)
  const [lean, setLean] = useState(-1)
  const [luck, setLuck] = useState(0)
  const ask = game.cardAsk && <p className="game-ask">{game.cardAsk}</p>
  if (game.deck === 'secret') return shown
    ? <>{ask}<p className="game-big">{card.t}</p><p className="game-ask">without saying</p><ul className="game-avoid">{card.list?.map(w => <li key={w}>{w}</li>)}</ul><button type="button" onClick={() => setShown(false)}>Hide the card</button></>
    : <><p className="game-big">Only the describer looks</p><p className="game-ask">Turn the screen away from the guesser first.</p><button type="button" onClick={() => setShown(true)}>Show the card</button></>
  if (game.deck === 'four') return <>{ask}<ul className="game-four">{card.list?.map(w => <li key={w}>{w}</li>)}</ul></>
  if (game.deck === 'lean') return <>{ask}<div className="game-lean">{card.t.split(' ').map((w, i) => <button type="button" key={i} aria-pressed={lean === i} onClick={() => setLean(i)}>{w}</button>)}</div></>
  if (game.deck === 'turns') return <>{ask}<p className="game-big">{card.t}</p><button type="button" aria-live="polite" onClick={() => setLuck(n => n + 1)}>{luck === 0 ? 'Begin the first turn' : luck % 2 ? 'Unluckily…' : 'Luckily…'}</button>{luck > 0 && <p className="game-ask">Finish the sentence, then tap for the next person.</p>}</>
  return <>{ask}{game.deck === 'dots' ? <DotGroups sizes={(card.list ?? []).map(Number)}/> : <p className="game-big">{card.t}</p>}
    {card.more && (shown ? <p aria-live="polite">{card.more}</p> : <button type="button" onClick={() => setShown(true)}>{game.moreLabel ?? 'Talk it over'}</button>)}</>
}

function Pile({ game }: { game: Game }) {
  const [pile, setPile] = useState<GameCard[]>(() => shuffle([...(game.cards ?? []), ...freshCards(game.id)]))
  const [at, setAt] = useState(0)
  const [canWrite, setCanWrite] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const abort = useRef<AbortController>(undefined)
  useEffect(() => { let on = true; void claudeSample().then(s => { if (on) setCanWrite(Boolean(s)) }); return () => { on = false; abort.current?.abort() } }, [])
  const card = pile[at]
  if (!card) return null
  const next = () => {
    setMessage('')
    if (at + 1 < pile.length) { setAt(at + 1); return }
    // The pile is finished: shuffle and begin again, never with the card just seen.
    const again = shuffle(pile); if (again[0] === card) again.push(again.shift()!)
    setPile(again); setAt(0)
    setMessage('You have seen every card, so the pile is shuffled.' + (canWrite ? ' You can also ask for fresh ones.' : ''))
  }
  async function fresh() {
    setBusy(true); setMessage('')
    const control = abort.current = new AbortController()
    try {
      const cards = await writeCards(game, control.signal)
      if (control.signal.aborted) return
      if (cards.length) { setPile([...pile.slice(0, at + 1), ...cards, ...pile.slice(at + 1)]); setAt(at + 1) }
      else setMessage('No new cards came this time. The pile is still here.')
    } catch { if (!control.signal.aborted) setMessage('No new cards came this time. The pile is still here.') }
    finally { if (!control.signal.aborted) setBusy(false) }
  }
  return <>
    <div className={'game-pile ' + toneOf(game)}><div className="game-card" key={at + card.t + (card.list ?? []).join()} aria-live="polite"><Face game={game} card={card}/>
      {card.fresh && <p className="game-fresh">Written by Claude on request · not reviewed</p>}</div></div>
    <button type="button" className="continue-button" onClick={next}><Layers size={20} aria-hidden="true"/> Draw another card</button>
    {canWrite && <button type="button" className="save-later" disabled={busy} onClick={() => void fresh()}><Sparkles size={18} aria-hidden="true"/> {busy ? 'Writing new cards…' : 'Write fresh cards'}</button>}
    {message && <p className="step-hint" role="status">{message}</p>}
  </>
}

export function Games({ selected }: { selected?: string }) {
  const [inspired, setInspired] = useState(() => anyExcept())
  if (!selected) return <>
    <header className="page-heading"><p className="eyebrow">Today</p><h1>Games to play together</h1><p>For the table, a walk or a wait.</p></header>
    <a className="intentions-card games-inspire" href="#games/inspire" onClick={() => setInspired(anyExcept())}><Layers size={28} aria-hidden="true"/><span><strong>Inspire me</strong><span>Let a game choose us.</span></span><ChevronRight size={20} aria-hidden="true"/></a>
    <div className="shelves">{[...new Set(games.map(g => g.group))].map(group => <GameShelf key={group} group={group}/>)}</div>
  </>
  const game = selected === 'inspire' ? inspired : games.find(g => g.id === selected)
  if (!game) return <header className="page-heading"><p className="eyebrow">Games</p><h1>Game not found</h1><p><a className="text-link" href="#games">See all games</a></p></header>
  const another = () => { setInspired(anyExcept(game.id)); location.hash = 'games/inspire'; window.scrollTo(0, 0) }
  return <div className="game-page">
    <header className="page-heading"><p className="eyebrow">{selected === 'inspire' ? 'Inspire me' : game.group}</p><h1>{game.title}</h1><p>{game.invite}</p></header>
    <Pile key={game.id} game={game}/>
    <div className="game-how">
      <p><strong>How to play</strong><br/>{game.how}</p>
      <p><strong>Gentler</strong><br/>{game.gentler}</p>
      <p><strong>Further</strong><br/>{game.further}</p>
      {game.note && <p className="step-hint">{game.note}</p>}
      {game.credit && <p className="step-hint">{game.credit}</p>}
    </div>
    <div className="game-more"><button type="button" className="text-link games-link" onClick={another}>Another game <ChevronRight size={16} aria-hidden="true"/></button><a className="text-link games-link" href="#games">See all games</a></div>
  </div>
}
