// C01 Inquiry and C03 For you, built to the founder's interactive prototype (15 Dec 2026).
// Inquiry: the wonder card, Guide me open with the engine's questions to explore together, then "Your exploration
// toolkit" where every category opens independently, "A new wonder?", and "Remember this moment".
// For you: the parent's own deeper understanding, reached from the toolkit. Content comes from the question engine
// (reviewed knowledge for families; staged drafts only in the founder preview, labelled). Where nothing reviewed
// exists for a category the screen says so plainly instead of inventing content.
import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowRight, BookOpen, ChevronDown, ChevronUp, Compass, Eye, GitBranch, Heart, Languages, Lightbulb, Music, Network, Palette, PlayCircle, Save, Telescope } from 'lucide-react'
import { composeQuestionCollection, type CollectionConcept, type ContentMode, type QuestionCollection } from './question-led/questionCollection'

export type ToolkitItem = { id: string; title: string; instruction: string }
export type ToolkitGroups = { read: ToolkitItem[]; observe: ToolkitItem[]; express: ToolkitItem[]; art: ToolkitItem[]; watch: ToolkitItem[] }

export function QuestionScreen({ words, childLabel, began, released, loadDrafts, toolkit, onRemember, onNewWonder }: {
  words: string
  childLabel: string
  began?: string
  released: readonly CollectionConcept[]
  loadDrafts?: () => Promise<CollectionConcept[]>
  toolkit: ToolkitGroups
  onRemember: () => Promise<void>
  onNewWonder: () => void
}) {
  const [drafts, setDrafts] = useState<CollectionConcept[]>()
  useEffect(() => { loadDrafts?.().then(setDrafts).catch(() => setDrafts(undefined)) }, [loadDrafts])
  const mode: ContentMode = drafts ? 'draft-preview' : 'released'
  const concepts = useMemo(() => drafts ? [...released, ...drafts] : [...released], [drafts, released])
  const result: QuestionCollection = useMemo(() => composeQuestionCollection(words, concepts, mode), [words, concepts, mode])
  const shown = result.status === 'collection' || result.status === 'open' ? result : undefined
  const concept = result.status === 'collection' ? result : undefined
  const parent = concept?.parent
  const draft = concept?.concept.status === 'draft'
  const questions = shown ? [...shown.questions].sort((a, b) => Number(Boolean(b.start)) - Number(Boolean(a.start))) : []

  const [view, setView] = useState<'inquiry' | 'for-you'>('inquiry')
  const [guideOpen, setGuideOpen] = useState(true)
  const [visualOpen, setVisualOpen] = useState(false)
  const [open, setOpen] = useState<Set<string>>(new Set())
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => { window.scrollTo(0, 0) }, [view])
  const toggle = (id: string) => setOpen(current => { const next = new Set(current); next.has(id) ? next.delete(id) : next.add(id); return next })
  const gap = (what: string) => <p className="tool-gap">No reviewed {what} for this wonder yet.</p>
  const list = (items: ToolkitItem[], what: string) => items.length
    ? <ul className="tool-list">{items.map(item => <li key={item.id}><strong>{item.title}</strong><span>{item.instruction}</span></li>)}</ul> : gap(what)
  const understanding = parent?.answer ?? parent?.understanding

  async function remember() {
    setError('')
    try { await onRemember(); setSaved(true) } catch (e) { setError(e instanceof Error ? e.message : 'This could not be saved.') }
  }

  const wonderCard = (label: string) => <div className="wonder-card">
    <img className="capture-picture inquiry-picture" src={import.meta.env.BASE_URL + 'illustrations/meadow.jpg'} alt="Watercolour of green hills, a soft sun and birds in flight"/>
    <div className="wonder-card-text">
      <span>{label}</span>
      <strong>{words}</strong>
      {concept && <em className="wonder-tags">{concept.concept.label}</em>}
    </div>
  </div>

  if (view === 'for-you') return <section className="inquiry-screen" aria-labelledby="for-you-title">
    <p className="inquiry-crumbs">Living inquiry / {concept?.concept.label ?? 'Your wonder'}</p>
    <div className="for-you-head"><div><h1 id="for-you-title">For you</h1><p>Deepen your own understanding.</p></div><span className="tool-icon big" aria-hidden="true"><Lightbulb size={26}/></span></div>
    {draft && <p className="draft-label">Founder preview · draft knowledge, not yet reviewed</p>}
    {wonderCard('Understanding the wonder')}
    <Fold id="essential" title="The essential understanding" icon={<Lightbulb size={20}/>} open={!open.has('essential-closed')} onToggle={() => toggle('essential-closed')}>
      <p>{understanding ?? ('note' in (shown?.parent ?? {}) ? shown?.parent.note : 'There is no checked explanation for this exact wonder yet.')}</p>
      {parent?.answer && parent.understanding && <p className="step-hint">{parent.understanding}</p>}
    </Fold>
    {parent?.showFirst && <Fold id="show-first" title="Something to show first" icon={<Eye size={20}/>} open={open.has('show-first')} onToggle={() => toggle('show-first')}><p>{parent.showFirst}</p></Fold>}
    {parent?.tryTogether && <Fold id="try" title="Something to try together" icon={<Telescope size={20}/>} open={open.has('try')} onToggle={() => toggle('try')}><p>{parent.tryTogether}</p></Fold>}
    {parent?.conversationExample && <Fold id="talk" title="How it might sound in conversation" icon={<Languages size={20}/>} open={open.has('talk')} onToggle={() => toggle('talk')}><p>{parent.conversationExample}</p></Fold>}
    {parent?.commonIdea && <>
      <h2 className="inquiry-h2">Common misconceptions</h2>
      <div className="misconceptions">{parent.commonIdea.split(/(?<=[.;])\s+/).filter(Boolean).map(idea => <p key={idea}>{idea}</p>)}</div>
    </>}
    {concept && concept.related.length > 0 && <>
      <h2 className="inquiry-h2">Beyond the immediate wonder</h2>
      <ul className="beyond">{concept.related.map(r => <li key={r.conceptId}>{r.label}</li>)}</ul>
    </>}
    {concept && <>
      <h2 className="inquiry-h2">Source</h2>
      <p className="step-hint">{concept.concept.source}</p>
    </>}
    <p className="for-you-note"><Heart size={18} aria-hidden="true"/><span>This understanding is for you. Your child need not encounter all of it today. Let the conversation grow naturally.</span></p>
    <button type="button" className="continue-button" onClick={() => setView('inquiry')}>Return to inquiry</button>
  </section>

  return <section className="inquiry-screen" aria-label="Living inquiry">
    <div className="inquiry-top"><span>{childLabel} · Living inquiry</span>{began && <span>{began}</span>}</div>
    {draft && <p className="draft-label">Founder preview · draft knowledge, not yet reviewed</p>}
    {result.status === 'safety' && <p className="notice" role="alert">{result.message}</p>}
    {wonderCard('Today’s wonder')}

    <div className="guide-card">
      <button type="button" className="guide-head" aria-expanded={guideOpen} onClick={() => setGuideOpen(v => !v)}>
        <Compass size={22} aria-hidden="true"/><span>Guide me</span>{guideOpen ? <ChevronUp size={20}/> : <ChevronDown size={20}/>}
      </button>
      {guideOpen && <>
        <p className="guide-sub">Questions to explore together</p>
        {questions.length ? <ul className="guide-questions">{questions.map(q => <li key={q.prompt}>{q.prompt}</li>)}</ul>
          : <p>{'message' in result ? result.message : 'Stay with your child’s own words for now.'}</p>}
        <p className="guide-note">Follow the question that interests your child. There is no required order.</p>
        {parent?.showFirst && <>
          <button type="button" className="guide-visual" aria-expanded={visualOpen} onClick={() => setVisualOpen(v => !v)}><Eye size={20} aria-hidden="true"/><span>Discover through a visual</span>{visualOpen ? <ChevronUp size={18}/> : <ChevronDown size={18}/>}</button>
          {visualOpen && <p className="step-hint">{parent.showFirst}</p>}
        </>}
      </>}
    </div>

    <header className="toolkit-head"><h2 className="inquiry-h2">Your exploration toolkit</h2><p>Open what feels appropriate for this moment.</p></header>
    <Tool id="for-you" icon={<Lightbulb size={20}/>} title="For you" sub="Understand the science behind the wonder." open={open} toggle={toggle}>
      <p>{understanding ?? (shown && 'note' in shown.parent ? shown.parent.note : 'There is no checked explanation for this exact wonder yet.')}</p>
      <button type="button" className="text-link" onClick={() => setView('for-you')}>Explore further <ArrowRight size={16}/></button>
    </Tool>
    <Tool id="words" icon={<Languages size={20}/>} title="Words" sub="Enrich your everyday conversations." open={open} toggle={toggle}>
      {parent?.vocabulary?.length ? <><p className="word-list">{parent.vocabulary.join(' · ')}</p>{parent.conversationExample && <p className="step-hint">“{parent.conversationExample}”</p>}</> : gap('words')}
    </Tool>
    <Tool id="read" icon={<BookOpen size={20}/>} title="Read & Discover" sub="Books, stories and reference materials." open={open} toggle={toggle}>{list(toolkit.read, 'books or stories')}</Tool>
    <Tool id="observe" icon={<Telescope size={20}/>} title="Observe & Experience" sub="Discover through real-world encounters." open={open} toggle={toggle}>
      {parent?.tryTogether && <p>{parent.tryTogether}</p>}{(toolkit.observe.length || !parent?.tryTogether) ? list(toolkit.observe, 'experiences') : null}
    </Tool>
    <Tool id="express" icon={<Palette size={20}/>} title="Expression Studio" sub="Draw, narrate, create and express." open={open} toggle={toggle}>{list(toolkit.express, 'expression ideas')}</Tool>
    <Tool id="art" icon={<Music size={20}/>} title="Art & Music" sub="Encounter beauty through different forms." open={open} toggle={toggle}>{list(toolkit.art, 'art or music')}</Tool>
    <Tool id="watch" icon={<PlayCircle size={20}/>} title="Watch & Listen" sub="Visual and auditory discoveries." open={open} toggle={toggle}>{list(toolkit.watch, 'videos or recordings')}</Tool>
    <Tool id="connections" icon={<Network size={20}/>} title="Learning connections" sub="Discover the wider landscape of knowledge." open={open} toggle={toggle}>
      {concept ? <ul className="tool-list">{[{ conceptId: concept.concept.conceptId, label: concept.concept.label }, ...concept.related].map(r => <li key={r.conceptId}><strong>{r.label}</strong></li>)}</ul> : gap('connections')}
    </Tool>
    <Tool id="inner" icon={<Heart size={20}/>} title="Inner Compass" sub="Relationships with life and the living world." open={open} toggle={toggle}>{gap('Inner Compass reflections')}</Tool>

    <div className="new-wonder-card">
      <p className="new-wonder-title"><GitBranch size={20} aria-hidden="true"/> A new wonder?</p>
      <p>Perhaps your conversation has taken a completely different direction.</p>
      <button type="button" className="text-link" onClick={onNewWonder}>Follow a new question <ArrowRight size={16}/></button>
    </div>
    <button type="button" className="continue-button" disabled={saved} onClick={() => void remember()}><Save size={20} aria-hidden="true"/> {saved ? 'Moment remembered' : 'Remember this moment'}</button>
    {error && <p className="error" role="alert">{error}</p>}
    <p className="away-note">Learning can continue away from the screen.</p>
  </section>
}

function Tool({ id, icon, title, sub, open, toggle, children }: { id: string; icon: ReactNode; title: string; sub: string; open: Set<string>; toggle: (id: string) => void; children: ReactNode }) {
  const isOpen = open.has(id)
  return <div className="tool-card">
    <button type="button" className="tool-head" aria-expanded={isOpen} aria-controls={'tool-' + id} onClick={() => toggle(id)}>
      <span className="tool-icon" aria-hidden="true">{icon}</span>
      <span className="tool-text"><strong>{title}</strong><span>{sub}</span></span>
      {isOpen ? <ChevronUp size={20} aria-hidden="true"/> : <ChevronDown size={20} aria-hidden="true"/>}
    </button>
    {isOpen && <div className="tool-body" id={'tool-' + id}>{children}</div>}
  </div>
}

function Fold({ id, title, icon, open, onToggle, children }: { id: string; title: string; icon: ReactNode; open: boolean; onToggle: () => void; children: ReactNode }) {
  return <div className="tool-card">
    <button type="button" className="fold-head" aria-expanded={open} aria-controls={'fold-' + id} onClick={onToggle}>
      <span aria-hidden="true">{icon}</span><strong>{title}</strong>{open ? <ChevronUp size={20} aria-hidden="true"/> : <ChevronDown size={20} aria-hidden="true"/>}
    </button>
    {open && <div className="tool-body" id={'fold-' + id}>{children}</div>}
  </div>
}
