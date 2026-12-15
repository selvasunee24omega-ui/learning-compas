// C01 Inquiry and C03 For you, built to the founder's interactive prototype (15 Dec 2026).
// Inquiry: the wonder card, Guide me open with the engine's questions to explore together, then "Your exploration
// toolkit" where every category opens independently, "A new wonder?", and "Remember this moment".
// For you: the parent's own deeper understanding, reached from the toolkit. Content comes from the question engine
// (reviewed knowledge for families; staged drafts only in the founder preview, labelled). Where nothing reviewed
// exists for a category the screen says so plainly instead of inventing content.
import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowRight, Bookmark, BookmarkCheck, BookOpen, ChevronDown, ChevronRight, ChevronUp, ExternalLink, Compass, Eye, GitBranch, Heart, Languages, Lightbulb, Music, Network, Palette, PlayCircle, Save, Telescope } from 'lucide-react'
import { findDeepContent, type DeepContent } from './inquiry-content'
import { composeQuestionCollection, type CollectionConcept, type ContentMode, type QuestionCollection } from './question-led/questionCollection'

export type ToolkitItem = { id: string; title: string; instruction: string }
export type ToolkitGroups = { read: ToolkitItem[]; observe: ToolkitItem[]; express: ToolkitItem[]; art: ToolkitItem[]; watch: ToolkitItem[] }

export function QuestionScreen({ words, childLabel, began, released, loadDrafts, toolkit, onRemember, onNewWonder, onFullToolkit, onFollowInquiry, parentHref }: {
  words: string
  childLabel: string
  began?: string
  released: readonly CollectionConcept[]
  loadDrafts?: () => Promise<CollectionConcept[]>
  toolkit: ToolkitGroups
  onRemember: () => Promise<void>
  onNewWonder: () => void
  onFullToolkit: () => void
  onFollowInquiry: (question: string) => void
  parentHref?: string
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
  const deep: DeepContent | undefined = drafts ? findDeepContent(words) : undefined
  const questions = deep?.questions ? deep.questions.map(prompt => ({ prompt })) : shown ? [...shown.questions].sort((a, b) => Number(Boolean(b.start)) - Number(Boolean(a.start))) : []
  const tags = deep ? deep.tags.join(' · ') : concept?.concept.label
  const topic = deep?.label ?? concept?.concept.label ?? 'Your wonder'
  const picture = deep ? 'illustrations/pond.jpg' : 'illustrations/meadow.jpg'
  const [shelf, setShelf] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem('llc.readingShelf') ?? '[]') } catch { return [] } })
  const keep = (title: string) => setShelf(current => {
    const next = current.includes(title) ? current.filter(t => t !== title) : [...current, title]
    try { localStorage.setItem('llc.readingShelf', JSON.stringify(next)) } catch { /* shelf stays for this visit only */ }
    return next
  })

  const [view, setView] = useState<'inquiry' | 'for-you' | 'read' | 'discover' | 'inner' | 'connections'>('inquiry')
  const [mapTab, setMapTab] = useState<'hub' | 'map'>('hub')
  const [stage, setStage] = useState(0)
  const [explained, setExplained] = useState(false)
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
    <img className="capture-picture inquiry-picture" src={import.meta.env.BASE_URL + picture} alt={deep ? 'Watercolour of a dragonfly over a quiet pond' : 'Watercolour of green hills, a soft sun and birds in flight'}/>
    <div className="wonder-card-text">
      <span>{label}</span>
      <strong>{words}</strong>
      {tags && <em className="wonder-tags">{tags}</em>}
    </div>
  </div>

  if (view === 'inner' && deep?.inner) {
    const c = deep.inner
    return <section className="inquiry-screen inner-screen" aria-labelledby="inner-title">
      <p className="inquiry-crumbs">Living inquiry / {topic} / Inner Compass</p>
      <header className="inner-head"><span className="tool-icon big" aria-hidden="true"><Heart size={26}/></span><h1 id="inner-title">Inner Compass</h1><p>Discovering the world. Discovering ourselves.</p></header>
      <p className="draft-label">Founder preview · draft, not yet reviewed</p>
      <div className="wonder-card inner-card">
        <img className="capture-picture inquiry-picture" src={import.meta.env.BASE_URL + picture} alt="Watercolour of a dragonfly over a quiet pond"/>
        <div className="wonder-card-text"><span>From today’s wonder</span><strong>{c.title}</strong><p>{c.summary}</p></div>
      </div>
      <p className="step-hint">Choose any invitation, or simply remain with the experience.</p>
      {c.invitations.map(inv => <div key={inv.title} className="tool-card">
        <button type="button" className="tool-head" aria-expanded={!open.has('inner-closed:' + inv.title)} onClick={() => toggle('inner-closed:' + inv.title)}>
          <span className="tool-icon" aria-hidden="true"><Heart size={18}/></span><span className="tool-text"><strong>{inv.title}</strong><span>{inv.sub}</span></span>
          {open.has('inner-closed:' + inv.title) ? <ChevronDown size={20} aria-hidden="true"/> : <ChevronUp size={20} aria-hidden="true"/>}
        </button>
        {!open.has('inner-closed:' + inv.title) && <div className="tool-body">
          {inv.questions.map(q => <p key={q} className="inner-q">{q}</p>)}
          <div className="for-parent"><span>For the parent</span><p>{inv.forParent}</p></div>
        </div>}
      </div>)}
      <div className="away-card"><h2>{c.away.title}</h2><img src={import.meta.env.BASE_URL + 'illustrations/meadow.jpg'} alt="Watercolour of green hills, a soft sun and birds in flight"/><p>{c.away.text}</p><p className="step-hint">{c.away.note}</p></div>
      <div className="tool-card comm-card"><p className="new-wonder-title"><Heart size={18} aria-hidden="true"/> Compassionate Communication</p><p>{c.communication.text}</p><p className="comm-example">{c.communication.example}</p><p className="step-hint">Parent guidance and a private reflection space for you are coming later.</p></div>
      <button type="button" className="continue-button" onClick={() => setView('inquiry')}>Return to our wonder</button>
      <p className="away-note">Some discoveries are simply lived.</p>
    </section>
  }

  if (view === 'connections' && deep?.connections) {
    const c = deep.connections
    return <section className="inquiry-screen" aria-labelledby="conn-title">
      <p className="inquiry-crumbs">Living inquiry / {topic} / Learning connections</p>
      <header><h1 id="conn-title" className="page-h1">Learning connections</h1><p className="page-sub">One wonder. Many worlds to discover.</p></header>
      <p className="draft-label">Founder preview · draft, not yet reviewed</p>
      <div className="start-card"><img src={import.meta.env.BASE_URL + picture} alt=""/><div><span>Our starting point</span><strong>{words}</strong></div></div>
      <div className="map-tabs" role="tablist" aria-label="View">
        <button type="button" role="tab" aria-selected={mapTab === 'hub'} onClick={() => setMapTab('hub')}>Connections</button>
        <button type="button" role="tab" aria-selected={mapTab === 'map'} onClick={() => setMapTab('map')}>Concept map</button>
      </div>
      <div className="map-card">
        {mapTab === 'hub' ? <HubDiagram centre={topic} nodes={c.hub}/> : <ConceptMap map={c.map}/>}
        <p>{mapTab === 'hub' ? 'Some of the pathways within this wonder' : c.map.caption}</p>
      </div>
      <header><h2 className="inquiry-h2">Explore the disciplines</h2><p className="page-sub">Follow a connection whenever curiosity leads there.</p></header>
      {c.disciplines.map(d => <div key={d.name} className="tool-card">
        <button type="button" className="tool-head" aria-expanded={open.has('disc:' + d.name)} onClick={() => toggle('disc:' + d.name)}>
          <span className="tool-icon leaf" aria-hidden="true"><Network size={18}/></span><span className="tool-text"><strong>{d.name}</strong><span>{d.sub}</span></span>
          {open.has('disc:' + d.name) ? <ChevronUp size={20} aria-hidden="true"/> : <ChevronDown size={20} aria-hidden="true"/>}
        </button>
        {open.has('disc:' + d.name) && <div className="tool-body">
          <span className="step-hint">Connected concepts</span><p className="concepts">{d.concepts.join(' · ')}</p>
          <span className="step-hint">A possible doorway</span><p className="doorway-q">{d.doorway}</p>
          <button type="button" className="text-link" onClick={() => onFollowInquiry(d.doorway)}>Follow this inquiry <ArrowRight size={16}/></button>
          <a className="text-link atlas-link" href="#parent-explore/domains">Explore in Knowledge Atlas <ChevronRight size={16}/></a>
        </div>}
      </div>)}
      <header><h2 className="inquiry-h2">When worlds come together</h2><p className="page-sub">Interdisciplinary possibilities</p></header>
      {c.projects.map(pr => <div key={pr.title} className="tool-card project-card">
        <strong>{pr.title}</strong><p>{pr.question}</p><span className="concepts">{pr.disciplines}</span>
        <button type="button" className="text-link" onClick={() => onFollowInquiry(pr.question)}>Explore project <ArrowRight size={16}/></button>
      </div>)}
      <a className="new-wonder-card growing" href="#library"><strong>Our growing understanding</strong><span>See how this encounter connects with earlier discoveries.</span></a>
      <button type="button" className="continue-button" onClick={() => setView('inquiry')}>Return to our wonder</button>
      <p className="away-note">Knowledge is interconnected. Let curiosity lead the way.</p>
    </section>
  }

  if (view === 'discover' && deep?.discover) {
    const d = deep.discover, s = d.stages[stage]
    const place = (world: 'water' | 'edge' | 'air') => d.stages.map((x, i) => x.world === world ? <span key={x.name} className={i === stage ? 'on' : ''}>{i + 1}. {x.name}</span> : null)
    return <section className="inquiry-screen" aria-labelledby="discover-title">
      <p className="inquiry-crumbs">Living inquiry / {topic} / Discover</p>
      <header><h1 id="discover-title" className="page-h1">{d.title}</h1><p className="page-sub">{d.intro}</p></header>
      <p className="draft-label">Founder preview · original illustrations; draft text, not yet reviewed</p>
      <div className="stage-panel">
        <div className="stage-grid">{d.stages.map((x, i) => <button key={x.name} type="button" className="stage-card" aria-pressed={i === stage} onClick={() => { setStage(i); setExplained(false) }}>
          <img src={import.meta.env.BASE_URL + 'illustrations/' + x.image} alt={x.alt}/><span>{i + 1}. {x.name}</span>
        </button>)}</div>
        <p className="step-hint stage-hint">Tap a stage to look more closely.</p>
      </div>
      <div className="tool-card look-card" aria-live="polite">
        <p className="look-title"><Eye size={22} aria-hidden="true"/> Look closely</p>
        <p className="step-hint">{s.name}</p>
        <p className="look-question">{s.question}</p>
        <button type="button" className="text-link" aria-expanded={explained} onClick={() => setExplained(v => !v)}>{explained ? 'Hide explanation' : 'Show explanation'}</button>
        {explained && <p className="look-explain">{s.explanation}</p>}
        {s.author === 'claude' && <p className="draft-label">Question and explanation drafted by Claude for your review</p>}
      </div>
      <h2 className="inquiry-h2">See the connections</h2>
      <div className="worlds" role="img" aria-label="Egg and nymph live in water; emergence happens at the water's edge; the adult lives in the air">
        <div className="world air"><em>AIR</em>{place('air')}</div>
        <div className="world edge">{place('edge')}</div>
        <div className="world water"><em>WATER</em>{place('water')}</div>
      </div>
      <button type="button" className="continue-button" onClick={() => setView('inquiry')}>Return to our wonder</button>
    </section>
  }

  if (view === 'read' && deep) return <section className="inquiry-screen" aria-labelledby="read-title">
    <p className="inquiry-crumbs">Living inquiry / {topic} / Read &amp; Discover</p>
    <header><h1 id="read-title" className="page-h1">Read &amp; Discover</h1><p className="page-sub">Let a wonder open the pages of another world.</p></header>
    <p className="draft-label">Founder preview · draft reading list, not yet reviewed</p>
    {wonderCard('Connected to your wonder')}
    {deep.reading.map(group => <Fold key={group.title} id={'read-' + group.title} title={group.title} icon={<BookOpen size={20}/>} open={!open.has('closed:' + group.title)} onToggle={() => toggle('closed:' + group.title)}>
      {group.intro && <p className="step-hint">{group.intro}</p>}
      <ul className="read-list">{group.items.map(item => <li key={item.title}>
        <span className="read-cover" aria-hidden="true"><BookOpen size={22}/></span>
        <div>
          <strong>{item.title}</strong>
          {item.by && <span className="read-by">{item.by}</span>}
          <p>{item.about}</p>
          {item.kind && <span className="read-kind">{item.kind}</span>}
          <div className="read-actions">
            {item.href ? <a className="text-link" href={item.href} target="_blank" rel="noopener noreferrer">Explore <ExternalLink size={14}/></a> : item.by ? <span className="read-kind">Find it at a library or bookshop</span> : <span/>}
            <button type="button" className="read-keep" aria-pressed={shelf.includes(item.title)} aria-label={(shelf.includes(item.title) ? 'Remove from' : 'Keep on') + ' our reading shelf: ' + item.title} onClick={() => keep(item.title)}>{shelf.includes(item.title) ? <BookmarkCheck size={20}/> : <Bookmark size={20}/>}</button>
          </div>
        </div>
      </li>)}</ul>
      {group.items.some(i => i.href) && <p className="step-hint">Hosted outside Living Learning Compass; please preview before sharing.</p>}
    </Fold>)}
    {deep.readingNext && <div className="new-wonder-card"><p className="new-wonder-title">Where else could reading take us?</p>
      <ul className="next-list">{deep.readingNext.map(t => <li key={t}><a href="#parent-explore">{t}<ChevronRight size={18}/></a></li>)}</ul></div>}
    <div className="tool-card shelf-card"><p><Bookmark size={18} aria-hidden="true"/> <strong>Our reading shelf</strong><span>{shelf.length} saved</span></p><p className="step-hint">Keep something for another day, if you wish.</p></div>
    <button type="button" className="continue-button" onClick={() => setView('inquiry')}>Return to our wonder</button>
    <p className="away-note">Read for the joy of discovering.</p>
  </section>

  if (view === 'for-you' && deep) return <section className="inquiry-screen" aria-labelledby="for-you-title">
    <p className="inquiry-crumbs">Living inquiry / {topic}</p>
    <div className="for-you-head"><div><h1 id="for-you-title">For you</h1><p>Deepen your own understanding.</p></div><span className="tool-icon big" aria-hidden="true"><Lightbulb size={26}/></span></div>
    <p className="draft-label">Founder preview · draft knowledge, not yet reviewed</p>
    {wonderCard('Understanding the wonder')}
    <Fold id="essential" title="The essential understanding" icon={<Lightbulb size={20}/>} open={!open.has('essential-closed')} onToggle={() => toggle('essential-closed')}><p>{deep.essential}</p></Fold>
    {deep.subtopics.map(t => <Fold key={t.title} id={'sub-' + t.title} title={t.title} icon={<ChevronRight size={18}/>} open={open.has('sub:' + t.title)} onToggle={() => toggle('sub:' + t.title)}>
      <p>{t.body}</p>{t.author === 'claude' && <p className="draft-label">Drafted by Claude for your review</p>}
    </Fold>)}
    <h2 className="inquiry-h2">Common misconceptions</h2>
    <div className="misconceptions">{deep.misconceptions.map(m => <div key={m.idea}><p className="mis-idea">{m.idea}</p><p className="mis-actually">{m.actually}</p></div>)}</div>
    <h2 className="inquiry-h2">Beyond the immediate wonder</h2>
    <ul className="beyond">{deep.beyond.map(b => <li key={b.title}><a href="#parent-explore"><span><strong>{b.title}</strong><span>{b.about}</span></span><ChevronRight size={18} aria-hidden="true"/></a></li>)}</ul>
    <h2 className="inquiry-h2">Scientific references</h2>
    <ul className="references">{deep.references.map(r => <li key={r.name}><strong>{r.name}</strong><span>{r.about}</span><a className="text-link" href={r.href} target="_blank" rel="noopener noreferrer">Visit resource <ExternalLink size={14}/></a></li>)}</ul>
    <p className="for-you-note"><Heart size={18} aria-hidden="true"/><span>This understanding is for you. Your child need not encounter all of it today. Let the conversation grow naturally.</span></p>
    <button type="button" className="continue-button" onClick={() => setView('inquiry')}>Return to inquiry</button>
  </section>

  if (view === 'for-you') return <section className="inquiry-screen" aria-labelledby="for-you-title">
    <p className="inquiry-crumbs">Living inquiry / {concept?.concept.label ?? 'Your wonder'}</p>
    <div className="for-you-head"><div><h1 id="for-you-title">For you</h1><p>Deepen your own understanding.</p></div><span className="tool-icon big" aria-hidden="true"><Lightbulb size={26}/></span></div>
    {(draft || deep) && <p className="draft-label">Founder preview · draft knowledge, not yet reviewed</p>}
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
    {parentHref && <a className="text-link" href={parentHref}>Return to previous inquiry</a>}
    <div className="inquiry-top"><span>{childLabel} · Living inquiry</span>{began && <span>{began}</span>}</div>
    {(draft || deep) && <p className="draft-label">Founder preview · draft knowledge, not yet reviewed</p>}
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
        {deep?.discover && <button type="button" className="guide-visual" onClick={() => setView('discover')}><Eye size={20} aria-hidden="true"/><span>Discover through a visual</span><ChevronRight size={18}/></button>}
        {!deep?.discover && parent?.showFirst && <>
          <button type="button" className="guide-visual" aria-expanded={visualOpen} onClick={() => setVisualOpen(v => !v)}><Eye size={20} aria-hidden="true"/><span>Discover through a visual</span>{visualOpen ? <ChevronUp size={18}/> : <ChevronDown size={18}/>}</button>
          {visualOpen && <p className="step-hint">{parent.showFirst}</p>}
        </>}
      </>}
    </div>

    <header className="toolkit-head"><h2 className="inquiry-h2">Your exploration toolkit</h2><p>Open what feels appropriate for this moment.</p></header>
    <Tool id="for-you" icon={<Lightbulb size={20}/>} title="For you" sub="Understand the science behind the wonder." open={open} toggle={toggle}>
      <p>{deep?.inBrief ?? understanding ?? (shown && 'note' in shown.parent ? shown.parent.note : 'There is no checked explanation for this exact wonder yet.')}</p>
      <button type="button" className="text-link" onClick={() => setView('for-you')}>Explore further <ArrowRight size={16}/></button>
    </Tool>
    <Tool id="words" icon={<Languages size={20}/>} title="Words" sub="Enrich your everyday conversations." open={open} toggle={toggle}>
      {parent?.vocabulary?.length ? <><p className="word-list">{parent.vocabulary.join(' · ')}</p>{parent.conversationExample && <p className="step-hint">“{parent.conversationExample}”</p>}</> : gap('words')}
    </Tool>
    <Tool id="read" icon={<BookOpen size={20}/>} title="Read & Discover" sub="Books, stories and reference materials." open={open} toggle={toggle}>
      {deep ? <><p>Picture books, knowledge books, free libraries, field guides and poetry connected to this wonder.</p><button type="button" className="text-link" onClick={() => setView('read')}>Open the reading list <ArrowRight size={16}/></button></> : list(toolkit.read, 'books or stories')}
    </Tool>
    <Tool id="observe" icon={<Telescope size={20}/>} title="Observe & Experience" sub="Discover through real-world encounters." open={open} toggle={toggle}>
      {parent?.tryTogether && <p>{parent.tryTogether}</p>}{(toolkit.observe.length || !parent?.tryTogether) ? list(toolkit.observe, 'experiences') : null}
    </Tool>
    <Tool id="express" icon={<Palette size={20}/>} title="Expression Studio" sub="Draw, narrate, create and express." open={open} toggle={toggle}>{list(toolkit.express, 'expression ideas')}</Tool>
    <Tool id="art" icon={<Music size={20}/>} title="Art & Music" sub="Encounter beauty through different forms." open={open} toggle={toggle}>{list(toolkit.art, 'art or music')}</Tool>
    <Tool id="watch" icon={<PlayCircle size={20}/>} title="Watch & Listen" sub="Visual and auditory discoveries." open={open} toggle={toggle}>{list(toolkit.watch, 'videos or recordings')}</Tool>
    <Tool id="connections" icon={<Network size={20}/>} title="Learning connections" sub="Discover the wider landscape of knowledge." open={open} toggle={toggle}>
      {deep?.connections ? <><p>{deep.connections.disciplines.map(d => d.name).slice(0, 6).join(' · ')} and more.</p><button type="button" className="text-link" onClick={() => setView('connections')}>Open learning connections <ArrowRight size={16}/></button></>
        : deep ? <ul className="tool-list">{deep.beyond.map(b => <li key={b.title}><strong>{b.title}</strong><span>{b.about}</span></li>)}</ul>
        : concept ? <ul className="tool-list">{[{ conceptId: concept.concept.conceptId, label: concept.concept.label }, ...concept.related].map(r => <li key={r.conceptId}><strong>{r.label}</strong></li>)}</ul> : gap('connections')}
    </Tool>
    <Tool id="inner" icon={<Heart size={20}/>} title="Inner Compass" sub="Relationships with life and the living world." open={open} toggle={toggle}>{deep?.inner ? <><p>{deep.inner.summary}</p><button type="button" className="text-link" onClick={() => setView('inner')}>Open Inner Compass <ArrowRight size={16}/></button></> : gap('Inner Compass reflections')}</Tool>

    <div className="new-wonder-card">
      <p className="new-wonder-title"><GitBranch size={20} aria-hidden="true"/> A new wonder?</p>
      <p>Perhaps your conversation has taken a completely different direction.</p>
      <button type="button" className="text-link" onClick={onNewWonder}>Follow a new question <ArrowRight size={16}/></button>
    </div>
    <button type="button" className="continue-button" disabled={saved} onClick={() => void remember()}><Save size={20} aria-hidden="true"/> {saved ? 'Moment remembered' : 'Remember this moment'}</button>
    {error && <p className="error" role="alert">{error}</p>}
    <p className="away-note">Learning can continue away from the screen.</p>
    <button type="button" className="save-later" onClick={onFullToolkit}>Open the full toolkit</button>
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

function HubDiagram({ centre, nodes }: { centre: string; nodes: { label: string; sub: string }[] }) {
  const tones = ['#E8EBDD', '#DDE8F3', '#EFEAF3', '#E8EBDD', '#DDE8F3', '#EFEAF3']
  return <svg viewBox="0 0 320 300" className="hub" role="img" aria-label={centre + ' connects to ' + nodes.map(n => n.label).join(', ')}>
    {nodes.map((n, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / nodes.length; const x = 160 + 112 * Math.cos(a), y = 150 + 112 * Math.sin(a)
      return <g key={n.label}><line x1="160" y1="150" x2={x} y2={y} stroke="#B9C2A6"/><rect x={x - 42} y={y - 20} width="84" height="40" rx="10" fill={tones[i % 6]}/>
        <text x={x} y={y - 3} textAnchor="middle" fontSize="11" fontWeight="600" fill="#34443C">{n.label}</text><text x={x} y={y + 11} textAnchor="middle" fontSize="9" fill="#66756B">{n.sub}</text></g> })}
    <circle cx="160" cy="150" r="44" fill="#F7F6EF" stroke="#B9C2A6"/>
    <text x="160" y="148" textAnchor="middle" fontSize="12" fontWeight="600" fill="#34443C">{centre}</text><text x="160" y="163" textAnchor="middle" fontSize="9" fill="#66756B">Living encounter</text>
  </svg>
}

function ConceptMap({ map }: { map: { top: string; left: [string, string][]; right: [string, string][]; bottom: [string, string] } }) {
  const box = (x: number, y: number, [t, s]: [string, string], fill: string) => <g><rect x={x - 66} y={y - 22} width="132" height="44" rx="10" fill={fill}/>
    <text x={x} y={y - 3} textAnchor="middle" fontSize="11" fontWeight="600" fill="#34443C">{t}</text>{s && <text x={x} y={y + 12} textAnchor="middle" fontSize="9.5" fill="#66756B">{s}</text>}</g>
  return <svg viewBox="0 0 320 330" className="hub" role="img" aria-label={'Concept map from ' + map.top + ' to ' + map.bottom[0]}>
    <g stroke="#B9C2A6"><line x1="150" y1="52" x2="88" y2="96"/><line x1="170" y1="52" x2="232" y2="96"/><line x1="88" y1="140" x2="88" y2="172"/><line x1="232" y1="140" x2="232" y2="172"/><line x1="96" y1="216" x2="150" y2="262"/><line x1="224" y1="216" x2="170" y2="262"/></g>
    {box(160, 36, [map.top, ''], '#E8EBDD')}{box(88, 118, map.left[0], '#DDE8F3')}{box(232, 118, map.right[0], '#EFEAF3')}
    {box(88, 194, map.left[1], '#DDE8F3')}{box(232, 194, map.right[1], '#EFEAF3')}{box(160, 284, map.bottom, '#E8EBDD')}
  </svg>
}
