// B01 Today, built to the founder's own mobile mockup (shared 15 Dec 2026): "Learning with" child pill,
// "Every day holds a wonder.", the Capture a wonder card with Begin inquiry, Continue discovering, the four
// illustrated doorways of Explore the world, and Our intentions. Wording follows the mockup exactly.
import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowRight, Camera, ChevronDown, ChevronRight, Compass, Heart, Mic, Sparkles, Sprout, User } from 'lucide-react'

const doorways = [
  { id: 'everyday', label: 'Everyday Life', image: 'everyday.jpg', alt: 'Watercolour of grains, berries and ginger on a table by a window over the fields', tone: 'tone-earth' },
  { id: 'domains', label: 'Knowledge Domains', image: 'knowledge.jpg', alt: 'Watercolour of open books, a globe and a magnifying glass', tone: 'tone-leaf' },
  { id: 'interests', label: 'Interests', image: 'interests.jpg', alt: 'Watercolour of a violin, a metronome and sheet music', tone: 'tone-lavender' },
  { id: 'experiences', label: 'Living Experiences', image: 'living.jpg', alt: 'Watercolour of hands planting a seedling', tone: 'tone-leaf' },
] as const

export function TodayHome({ childLabel, recent, onBegin }: {
  childLabel: string
  recent?: { title: string; href: string; photo?: string }
  onBegin: (words: string) => Promise<void>
}) {
  const [words, setWords] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function begin(e: FormEvent) {
    e.preventDefault()
    if (!words.trim()) return
    setBusy(true); setError('')
    try { await onBegin(words.trim()) } catch (err) { setError(err instanceof Error ? err.message : 'This could not be saved. Your words are still here.') }
    finally { setBusy(false) }
  }
  const image = (name: string) => import.meta.env.BASE_URL + 'today/' + name

  return <div className="today-home">
    <div className="learning-with">
      <span>Learning with</span>
      <span className="child-pill"><User size={16} aria-hidden="true"/>{childLabel}<ChevronDown size={16} aria-hidden="true"/></span>
    </div>

    <header className="today-hello">
      <h1>Every day holds a wonder.</h1>
      <p>What did your child notice, ask or experience today?</p>
    </header>

    <form className="capture-card" onSubmit={e => void begin(e)} aria-labelledby="capture-title">
      <div className="capture-head"><h2 id="capture-title">Capture a wonder</h2><Sparkles size={22} aria-hidden="true"/></div>
      <label className="sr-only" htmlFor="capture-words">Your child’s question, conversation or discovery</label>
      <textarea id="capture-words" value={words} onChange={e => setWords(e.target.value)} rows={2} placeholder="A question, a conversation, a little discovery…"/>
      <div className="capture-actions">
        <span className="capture-tools">
          <button type="button" disabled aria-label="Voice note (coming later)" title="Voice note (coming later)"><Mic size={20}/></button>
          <button type="button" disabled aria-label="Photo (coming later)" title="Photo (coming later)"><Camera size={20}/></button>
        </span>
        <button type="submit" className="begin-button" disabled={!words.trim() || busy}>Begin inquiry <ArrowRight size={18} aria-hidden="true"/></button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
    </form>

    {recent && <section aria-labelledby="continue-title">
      <div className="today-section-bar"><h2 id="continue-title">Continue discovering</h2><a href="#library">View all</a></div>
      <a className="continue-card" href={recent.href}>
        {recent.photo ? <img src={recent.photo} alt=""/> : <span className="continue-thumb" aria-hidden="true"><Sprout size={28}/></span>}
        <span><strong>{recent.title}</strong><span>A wonder to return to</span></span>
        <ChevronRight size={20} aria-hidden="true"/>
      </a>
    </section>}

    <section aria-labelledby="explore-world-title">
      <h2 id="explore-world-title">Explore the world</h2>
      <p className="today-sub">Find inspiration wherever life takes you.</p>
      <div className="world-grid">
        {doorways.map(d => <a key={d.id} className={'world-card ' + d.tone} href={'#parent-explore/' + d.id}>
          <img src={image(d.image)} alt={d.alt}/>
          <span>{d.label}</span>
        </a>)}
      </div>
    </section>

    <a className="intentions-card" href="#intentions">
      <Compass size={28} aria-hidden="true"/>
      <span><strong>Our intentions</strong><span>Follow what matters to us.</span></span>
      <ChevronRight size={20} aria-hidden="true"/>
    </a>
  </div>
}

export function LogoMark() {
  return <svg className="logo-mark" viewBox="0 0 48 52" aria-hidden="true">
    <path d="M24 50 C10 40 2 32 2 22 C2 15 7 11 13 11 C18 11 22 14 24 18 C26 14 30 11 35 11 C41 11 46 15 46 22 C46 32 38 40 24 50Z" fill="#A99BC8"/>
    <path d="M24 46 V10" stroke="#55703F" strokeWidth="4.5" strokeLinecap="round" fill="none"/>
    <path d="M24 12 C21 4 13 2 7 5 C10 12 18 14 24 12Z" fill="#55703F"/>
    <path d="M24 12 C27 4 35 2 41 5 C38 12 30 14 24 12Z" fill="#55703F"/>
  </svg>
}

// B02 Capture a wonder, built to the founder's interactive mockup (15 Dec 2026). The mockup's picture is a
// third-party (Etsy) image and cannot be used; the frame keeps its place until a rights-cleared illustration
// is supplied.
export function CaptureWonder({ childLabel, initial, onContinue, onSave }: {
  childLabel: string
  initial: string
  onContinue: (words: string, context: string) => Promise<void>
  onSave: (words: string, context: string) => Promise<void>
}) {
  const [words, setWords] = useState(initial)
  const [context, setContext] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function run(action: typeof onContinue) {
    if (!words.trim()) { setError('Write what happened first.'); return }
    setBusy(true); setError('')
    try { await action(words.trim(), context.trim()) } catch (err) { setError(err instanceof Error ? err.message : 'This could not be saved. Your words are still here.') }
    finally { setBusy(false) }
  }
  return <form className="capture-screen" onSubmit={e => { e.preventDefault(); void run(onContinue) }}>
    <div className="learning-with">
      <span>A moment with</span>
      <span className="child-pill"><User size={16} aria-hidden="true"/>{childLabel}</span>
    </div>
    <div className="capture-picture" role="img" aria-label="Space for an illustration"><Sprout size={36} aria-hidden="true"/></div>
    <header className="today-hello">
      <h1>Capture a wonder</h1>
      <p>Learning begins with noticing.</p>
    </header>
    <label className="capture-label" htmlFor="capture-what">What happened?</label>
    <textarea id="capture-what" className="capture-input" value={words} onChange={e => setWords(e.target.value)} rows={3}/>
    <div className="capture-tools-row">
      <button type="button" disabled title="Coming later"><Mic size={18} aria-hidden="true"/> Speak</button>
      <button type="button" disabled title="Coming later"><Camera size={18} aria-hidden="true"/> Photo</button>
    </div>
    <div className="capture-label-row"><label className="capture-label" htmlFor="capture-context">A little more context</label><span>Optional</span></div>
    <textarea id="capture-context" className="capture-input" value={context} onChange={e => setContext(e.target.value)} rows={2} placeholder="Where were you? What did your child notice, say or do?"/>
    <p className="capture-reassure"><Heart size={20} aria-hidden="true"/><span>You don't need to know the answer. Simply begin with what your child noticed.</span></p>
    {error && <p className="error" role="alert">{error}</p>}
    <button type="submit" className="continue-button" disabled={busy}>Continue <ArrowRight size={18} aria-hidden="true"/></button>
    <button type="button" className="save-later" disabled={busy} onClick={() => void run(onSave)}>Save for another time</button>
  </form>
}
