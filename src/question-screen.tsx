// C01 Inquiry and C03 For you, built to the founder's interactive prototype (15 Dec 2026).
// Inquiry: the wonder card, Guide me open with the engine's questions to explore together, then "Your exploration
// toolkit" where every category opens independently, "A new wonder?", and "Remember this moment".
// For you: the parent's own deeper understanding, reached from the toolkit. Content comes from the question engine
// (reviewed knowledge for families; staged drafts only in the founder preview, labelled). Where nothing reviewed
// exists for a category the screen says so plainly instead of inventing content.
import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowRight, Bookmark, BookmarkCheck, BookOpen, ChevronDown, ChevronRight, ChevronUp, ExternalLink, Compass, Eye, GitBranch, Heart, Languages, Lightbulb, Music, Network, Palette, PlayCircle, Puzzle, Save, Telescope } from 'lucide-react'
import { findDeepContent, type DeepContent } from './inquiry-content'
import { conceptBase, type ConceptBase, alongside } from './concept-base'
import { composeLiveWonder, conceptBooks, findLiveReading, keptLiveWonder } from './live-wonder'
import { ArtImage, BookCover } from './CoverArt'
import { savedId, toggleSaved, useSaved, type SavedKind } from './saved-later'
import { type Problem, artMusicFor, gamesFor, watchListenFor, problemsFor, projectsFor, resourcesFor, sourceName } from './pbl'
import { composeQuestionCollection, domainStarterQuestions, type CollectionConcept, type ContentMode, type QuestionCollection } from './question-led/questionCollection'

export type ToolkitItem = { id: string; title: string; instruction: string }
export type ToolkitGroups = { read: ToolkitItem[]; observe: ToolkitItem[]; express: ToolkitItem[]; art: ToolkitItem[]; watch: ToolkitItem[] }

export function QuestionScreen({ words, childLabel, began, atlasId, released, loadDrafts, toolkit, onRemember, onNewWonder, onFullToolkit, onFollowInquiry, parentHref, onJournalNote }: {
  words: string
  childLabel: string
  atlasId?: string
  began?: string
  released: readonly CollectionConcept[]
  loadDrafts?: () => Promise<CollectionConcept[]>
  toolkit: ToolkitGroups
  onRemember: () => Promise<void>
  onNewWonder: () => void
  onFullToolkit: () => void
  onFollowInquiry: (question: string) => void
  parentHref?: string
  onJournalNote: (note: string, project: string) => Promise<void>
}) {
  const [drafts, setDrafts] = useState<CollectionConcept[]>()
  useEffect(() => { loadDrafts?.().then(setDrafts).catch(() => setDrafts(undefined)) }, [loadDrafts])
  const mode: ContentMode = drafts ? 'draft-preview' : 'released'
  const concepts = useMemo(() => drafts ? [...released, ...drafts] : [...released], [drafts, released])
  const result: QuestionCollection = useMemo(() => composeQuestionCollection(words, concepts, mode), [words, concepts, mode])
  // A wonder opened from an Explore heading names its Atlas concept; the engine's guess is used only when it agrees.
  const fromExplore = atlasId ? conceptBase(atlasId) : undefined
  const engineFits = !fromExplore || (result.status === 'collection' && result.concept.conceptId === atlasId)
  const shown = engineFits && (result.status === 'collection' || result.status === 'open') ? result : undefined
  const concept = engineFits && result.status === 'collection' ? result : undefined
  const parent = concept?.parent
  const draft = concept?.concept.status === 'draft'
  const found = findDeepContent(words, Boolean(drafts))
  const packed: DeepContent | undefined = fromExplore && found?.conceptId !== atlasId ? undefined : found
  // The Knowledge Atlas base for this wonder's canonical concept (founder preview): the pack's concept, else the engine's.
  const atlas: ConceptBase | undefined = fromExplore ?? (drafts ? conceptBase(packed?.conceptId ?? concept?.concept.conceptId) : undefined)
  // Layer 3 (founder preview): no pack, so Claude composes the page on the spot from the Atlas record.
  // Never for a safety topic or while the parent still has to choose what the wonder is about.
  const canCompose = Boolean(drafts) && !packed && result.status !== 'safety' && result.status !== 'ambiguous'
  const [live, setLive] = useState<DeepContent | undefined>(() => keptLiveWonder(words))
  const [liveState, setLiveState] = useState<'idle' | 'composing' | 'ready' | 'none'>(() => keptLiveWonder(words) ? 'ready' : 'idle')
  useEffect(() => {
    if (!canCompose || live) return
    const ctl = new AbortController()
    setLiveState('composing')
    composeLiveWonder(words, atlas, ctl.signal)
      .then(pack => { if (!ctl.signal.aborted) { setLive(pack); setLiveState(pack ? 'ready' : 'none') } })
      .catch(() => { if (!ctl.signal.aborted) setLiveState('none') })
    return () => ctl.abort()
  }, [canCompose, words, atlas?.conceptId])   // eslint-disable-line react-hooks/exhaustive-deps
  const deep: DeepContent | undefined = packed ?? (canCompose ? live : undefined)
  // Problem- and project-based learning: the registries first, then a problem composed on the spot.
  const pblConcept = deep?.conceptId && deep.conceptId !== 'none' ? deep.conceptId : atlas?.conceptId ?? concept?.concept.conceptId
  const registryProblems = problemsFor(pblConcept)
  const registryProjects = projectsFor(pblConcept)
  const linkedResources = resourcesFor(pblConcept)
  const artAndMusic = artMusicFor(pblConcept)
  const watchAndListen = watchListenFor(pblConcept)
  const wonderGames = gamesFor(pblConcept).slice(0, 2)
  // Books the founder's Notion repository maps to this concept, not already on the page.
  const shownTitles = new Set((deep?.reading ?? []).flatMap(g => g.items.map(i => i.title.toLowerCase())))
  const repoBooks = conceptBooks(pblConcept).filter(b => !shownTitles.has(b.title.toLowerCase())).slice(0, 6)
  const isLive = !packed && Boolean(deep)
  const [liveReading, setLiveReading] = useState<'idle' | 'finding' | 'none'>('idle')
  async function findReading() {
    if (!deep) return
    setLiveReading('finding')
    try {
      const groups = await findLiveReading(deep, new AbortController().signal)
      if (groups?.length) { setLive({ ...deep, reading: [...deep.reading, ...groups] }); setLiveReading('idle') } else setLiveReading('none')
    } catch { setLiveReading('none') }
  }
  const questions = deep?.questions ? deep.questions.map(prompt => ({ prompt })) : !shown?.questions.length && atlas?.questions.length ? atlas.questions.slice(0, 7).map(q => ({ prompt: q.text }))
    : shown?.questions.length ? [...shown.questions].sort((a, b) => Number(Boolean(b.start)) - Number(Boolean(a.start)))
    // Opened from Explore on a concept with no questions of its own (most maths): domain-shaped starters, not science ones.
    : fromExplore ? domainStarterQuestions(fromExplore.conceptId).map(prompt => ({ prompt })) : []
  const tags = deep ? deep.tags.join(' · ') : concept?.concept.label
  const topic = deep?.label ?? concept?.concept.label ?? (atlas ? atlas.label[0].toUpperCase() + atlas.label.slice(1) : 'Your wonder')
  const picture = deep?.hero ? 'illustrations/' + deep.hero.image : deep && !isLive ? 'illustrations/pond.jpg' : 'illustrations/meadow.jpg'
  const pictureAlt = deep?.hero?.alt ?? (deep && !isLive ? 'Watercolour of a dragonfly over a quiet pond' : 'Watercolour of green hills, a soft sun and birds in flight')
  const later = useSaved()
  const isSaved = (kind: SavedKind, title: string) => later.some(x => x.id === savedId(kind, title))
  const SaveButton = ({ kind, title, by, href, size = 18 }: { kind: SavedKind; title: string; by?: string; href?: string; size?: number }) => {
    const on = isSaved(kind, title)
    return <button type="button" className="read-keep" aria-pressed={on} aria-label={(on ? 'Remove from' : 'Save to') + ' your Library for later: ' + title}
      onClick={() => toggleSaved({ kind, title, by, href: href?.startsWith('https://') ? href : undefined, wonder: words })}>{on ? <BookmarkCheck size={size}/> : <Bookmark size={size}/>}</button>
  }

  const [view, setView] = useState<'inquiry' | 'for-you' | 'read' | 'discover' | 'inner' | 'connections' | 'project'>('inquiry')
  const [mapTab, setMapTab] = useState<'hub' | 'map'>('hub')
  const [project, setProject] = useState<string>()
  const [creation, setCreation] = useState('')
  const [studioNote, setStudioNote] = useState('')
  const [note, setNote] = useState('')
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
  const understanding = parent?.answer ?? parent?.understanding ?? atlas?.answer ?? atlas?.understanding

  async function remember() {
    setError('')
    try { await onRemember(); setSaved(true) } catch (e) { setError(e instanceof Error ? e.message : 'This could not be saved.') }
  }

  const wonderCard = (label: string) => <div className="wonder-card">
    <img className="capture-picture inquiry-picture" src={import.meta.env.BASE_URL + picture} alt={pictureAlt}/>
    <div className="wonder-card-text">
      <span>{label}</span>
      <strong>{words}</strong>
      {tags && <em className="wonder-tags">{tags}</em>}
    </div>
  </div>

  const chosen = deep?.projects?.find(p => p.title === project)
  if (view === 'project' && chosen) {
    const pr = chosen
    const section = (id: string, title: string, sub: string, icon: ReactNode, body: ReactNode) => <div className="tool-card">
      <button type="button" className="tool-head" aria-expanded={!open.has('pclosed:' + id)} onClick={() => toggle('pclosed:' + id)}>
        <span className="tool-icon leaf" aria-hidden="true">{icon}</span><span className="tool-text"><strong>{title}</strong><span>{sub}</span></span>
        {open.has('pclosed:' + id) ? <ChevronDown size={20} aria-hidden="true"/> : <ChevronUp size={20} aria-hidden="true"/>}
      </button>
      {!open.has('pclosed:' + id) && <div className="tool-body">{body}</div>}
    </div>
    return <section className="inquiry-screen" aria-labelledby="project-title">
      <p className="inquiry-crumbs">Living inquiry / Expression Studio / Projects</p>
      {deep?.status === "draft" && <p className="draft-label">Founder preview · draft, not yet reviewed</p>}
      <div className="wonder-card">
        <img className="capture-picture inquiry-picture" src={import.meta.env.BASE_URL + 'illustrations/stage-adult.jpg'} alt="Watercolour of a dragonfly resting on a stem"/>
        <div className="wonder-card-text"><span>An interdisciplinary exploration</span><h1 id="project-title" className="wonder-title">{pr.title}</h1><p>{pr.question}</p>
          <p className="chips">{pr.disciplines.map(d => <span key={d}>{d}</span>)}</p><span>{pr.audience}</span></div>
      </div>
      <header><h2 className="inquiry-h2">Where curiosity can take us</h2><p className="page-sub">Choose one exploration or return to another on a different day.</p></header>
      <div className="map-card"><HubDiagram centre={pr.centre.label} centreSub={pr.centre.sub} nodes={pr.paths}/></div>
      {section('observe', pr.observe.title, pr.observe.sub, <Eye size={18}/>, <>
        <img className="section-picture" src={import.meta.env.BASE_URL + 'illustrations/stage-adult.jpg'} alt="Watercolour of a dragonfly resting on a stem"/>
        <p className="doorway-q"><strong>{pr.observe.heading}</strong></p>{pr.observe.questions.map(q => <p key={q} className="inner-q">{q}</p>)}
        <div className="for-parent"><span>For the parent</span><p>{pr.observe.forParent}</p></div></>)}
      {section('science', pr.science.title, pr.science.sub, <Telescope size={18}/>, <>
        <ForcesDiagram/><p className="step-hint">{pr.science.caption}</p>
        <p className="doorway-q"><strong>{pr.science.activityTitle}</strong></p><p>{pr.science.activity}</p><p className="inner-q">{pr.science.question}</p></>)}
      {section('maths', pr.maths.title, pr.maths.sub, <Network size={18}/>, <>
        <p className="inner-q">{pr.maths.question}</p><SymmetryDiagram/>
        <p className="doorway-q"><strong>{pr.maths.activityTitle}</strong></p><p>{pr.maths.activity}</p><p className="inner-q">{pr.maths.followUp}</p></>)}
      {section('inventor', pr.inventor.title, pr.inventor.sub, <Lightbulb size={18}/>, <>
        {pr.inventor.people.map(person => <div key={person.name} className="person"><strong>{person.name}</strong>{person.years && <span className="step-hint">{person.years}</span>}<p>{person.about}</p></div>)}
        <p className="doorway-q"><strong>{pr.inventor.todayTitle}</strong></p><p>{pr.inventor.today}</p>
        <div className="for-parent"><span>{pr.inventor.problemTitle}</span><p>{pr.inventor.problem}</p></div></>)}
      {section('studio', 'Expression Studio', pr.studio.intro, <Palette size={18}/>, <>
        <fieldset className="began"><legend className="capture-label">{pr.studio.prompt}</legend>
          {pr.studio.options.map(o => <label key={o}><input type="radio" name="creation" checked={creation === o} onChange={() => setCreation(o)}/>{o}</label>)}</fieldset>
        <button type="button" className="continue-button" disabled={!creation} onClick={() => setStudioNote('The design studio is being designed with you next. Your choice: ' + creation + '.')}>Enter the design studio</button>
        {studioNote && <p className="step-hint" role="status">{studioNote}</p>}</>)}
      {section('read', 'Read & Discover', 'Stories of nature, discovery and invention', <BookOpen size={18}/>, <ul className="read-list">{pr.reading.map(item => <li key={item.title}>
        <span className="read-cover" aria-hidden="true"><BookOpen size={22}/></span><div><strong>{item.title}</strong><span className="read-by">{item.by}</span><p>{item.about}</p></div></li>)}</ul>)}
      <div className="new-wonder-card"><p className="new-wonder-title"><Heart size={20} aria-hidden="true"/> Inner Compass</p>{pr.inner.map(q => <p key={q}>{q}</p>)}</div>
      <div className="tool-card remember-card">
        <label className="capture-label" htmlFor="project-note">Remember our discoveries</label>
        <span className="step-hint">Optional · Living Inquiry Journal</span>
        <textarea id="project-note" className="capture-input" rows={3} value={note} onChange={e => setNote(e.target.value)} placeholder="Something we noticed, imagined, created or understood"/>
        <button type="button" className="secondary-button" disabled={!note.trim()} onClick={() => void onJournalNote(note.trim(), pr.title).catch(e => setError(e instanceof Error ? e.message : 'This could not be saved.'))}>Open journal entry</button>
        {error && <p className="error" role="alert">{error}</p>}
      </div>
      <button type="button" className="continue-button" onClick={() => setView('inquiry')}>Return to our original wonder</button>
      <p className="away-note">{pr.closing}</p>
    </section>
  }

  if (view === 'inner' && deep?.inner) {
    const c = deep.inner
    return <section className="inquiry-screen inner-screen" aria-labelledby="inner-title">
      <p className="inquiry-crumbs">Living inquiry / {topic} / Inner Compass</p>
      <header className="inner-head"><span className="tool-icon big" aria-hidden="true"><Heart size={26}/></span><h1 id="inner-title">Inner Compass</h1><p>Discovering the world. Discovering ourselves.</p></header>
      {deep?.status === "draft" && <p className="draft-label">Founder preview · draft, not yet reviewed</p>}
      <div className="wonder-card inner-card">
        <img className="capture-picture inquiry-picture" src={import.meta.env.BASE_URL + picture} alt={pictureAlt}/>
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
      {deep?.status === "draft" && <p className="draft-label">Founder preview · draft, not yet reviewed</p>}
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
        <button type="button" className="text-link" onClick={() => { if (deep.projects?.some(p => p.title === pr.title)) { setProject(pr.title); setView('project') } else onFollowInquiry(pr.question) }}>Explore project <ArrowRight size={16}/></button>
      </div>)}
      <a className="new-wonder-card growing" href="#library"><strong>Our growing understanding</strong><span>See how this encounter connects with earlier discoveries.</span></a>
      <button type="button" className="continue-button" onClick={() => setView('inquiry')}>Return to our wonder</button>
      <p className="away-note">Knowledge is interconnected. Let curiosity lead the way.</p>
    </section>
  }

  if (view === 'discover' && deep?.discover) {
    const d = deep.discover, s = d.stages[stage]
    const zones = d.zones ?? [{ id: 'air', label: 'AIR' }, { id: 'edge', label: '' }, { id: 'water', label: 'WATER' }]
    const place = (world: string) => d.stages.map((x, i) => x.world === world ? <span key={x.name} className={i === stage ? 'on' : ''}>{i + 1}. {x.name}</span> : null)
    return <section className="inquiry-screen" aria-labelledby="discover-title">
      <p className="inquiry-crumbs">Living inquiry / {topic} / Discover</p>
      <header><h1 id="discover-title" className="page-h1">{d.title}</h1><p className="page-sub">{d.intro}</p></header>
      {deep?.status === "draft" && <p className="draft-label">Founder preview · original illustrations; draft text, not yet reviewed</p>}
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
      <div className="worlds" role="img" aria-label={zones.map(z => (z.label || z.id) + ': ' + d.stages.filter(x => x.world === z.id).map(x => x.name).join(', ')).join('; ')}>
        {zones.map((z, i) => <div key={z.id} className={'world ' + (d.zones ? 'zone zone-' + i : z.id)}>{z.label && <em>{z.label}</em>}{place(z.id)}</div>)}
      </div>
      <button type="button" className="continue-button" onClick={() => setView('inquiry')}>Return to our wonder</button>
    </section>
  }

  if (view === 'read' && deep) return <section className="inquiry-screen" aria-labelledby="read-title">
    <p className="inquiry-crumbs">Living inquiry / {topic} / Read &amp; Discover</p>
    <header><h1 id="read-title" className="page-h1">Read &amp; Discover</h1><p className="page-sub">Let a wonder open the pages of another world.</p></header>
    {deep?.status === "draft" && <p className="draft-label">Founder preview · draft reading list, not yet reviewed</p>}
    {wonderCard('Connected to your wonder')}
    {isLive && !deep.reading.some(g => g.title === 'Found for this wonder') && <div className="tool-card"><div className="tool-body">
      <p>{deep.reading.length ? 'Claude can also look on the web for free stories, poems and books, and show only pages it actually found.' : 'No reviewed reading list for this wonder yet. Claude can look for free stories, poems and books on the web and show only pages it actually found.'}</p>
      <button type="button" className="button" disabled={liveReading === 'finding'} onClick={findReading}>{liveReading === 'finding' ? 'Looking…' : 'Find books and stories'}</button>
      {liveReading === 'none' && <p className="step-hint">Nothing checkable was found this time.</p>}
    </div></div>}
    {repoBooks.length > 0 && <Fold id="read-repository" title="From our reading repository" icon={<BookOpen size={20}/>} open={!open.has('closed:repo')} onToggle={() => toggle('closed:repo')}>
      <p className="step-hint">Books your Notion repository links to this concept. Discovery candidates: edition and fit not yet checked.</p>
      <ul className="read-list">{repoBooks.map(b => <li key={b.id}>
        <BookCover title={b.title} by={b.by}/>
        <div><strong>{b.title}</strong>{b.by && <span className="read-by">{b.by}</span>}{b.activity && <p>To try alongside: {b.activity}</p>}
          <div className="read-actions">{b.href?.startsWith('https://') ? <a className="text-link" href={b.href} target="_blank" rel="noopener noreferrer">Explore <ExternalLink size={14}/></a> : <span className="read-kind">Find it at a library or bookshop</span>}
          <SaveButton kind="book" title={b.title} by={b.by} href={b.href}/></div>
        </div></li>)}</ul>
    </Fold>}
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
            <SaveButton kind="book" title={item.title} href={(item as { href?: string }).href} size={20}/>
          </div>
        </div>
      </li>)}</ul>
      {group.items.some(i => i.href) && <p className="step-hint">Hosted outside Living Learning Compass; please preview before sharing.</p>}
    </Fold>)}
    {deep.readingNext && <div className="new-wonder-card"><p className="new-wonder-title">Where else could reading take us?</p>
      <ul className="next-list">{deep.readingNext.map(t => <li key={t}><a href="#parent-explore">{t}<ChevronRight size={18}/></a></li>)}</ul></div>}
    <div className="tool-card shelf-card"><p><Bookmark size={18} aria-hidden="true"/> <strong>Saved for later</strong><span>{later.length} saved</span></p><p className="step-hint">Keep something for another day, if you wish. Find it under Library.</p></div>
    <button type="button" className="continue-button" onClick={() => setView('inquiry')}>Return to our wonder</button>
    <p className="away-note">Read for the joy of discovering.</p>
  </section>

  if (view === 'for-you' && deep) return <section className="inquiry-screen" aria-labelledby="for-you-title">
    <p className="inquiry-crumbs">Living inquiry / {topic}</p>
    <div className="for-you-head"><div><h1 id="for-you-title">For you</h1><p>Deepen your own understanding.</p></div><span className="tool-icon big" aria-hidden="true"><Lightbulb size={26}/></span></div>
    {deep?.status === "draft" && <p className="draft-label">Founder preview · draft knowledge, not yet reviewed</p>}
    {wonderCard('Understanding the wonder')}
    <Fold id="essential" title="The essential understanding" icon={<Lightbulb size={20}/>} open={!open.has('essential-closed')} onToggle={() => toggle('essential-closed')}><p>{deep.essential}</p></Fold>
    {deep.subtopics.map(t => <Fold key={t.title} id={'sub-' + t.title} title={t.title} icon={<ChevronRight size={18}/>} open={open.has('sub:' + t.title)} onToggle={() => toggle('sub:' + t.title)}>
      <p>{t.body}</p>{t.author === 'claude' && <p className="draft-label">Drafted by Claude for your review</p>}
    </Fold>)}
    <h2 className="inquiry-h2">Common misconceptions</h2>
    <div className="misconceptions">{deep.misconceptions.map(m => <div key={m.idea}><p className="mis-idea">{m.idea}</p><p className="mis-actually">{m.actually}</p></div>)}</div>
    <h2 className="inquiry-h2">Beyond the immediate wonder</h2>
    <ul className="beyond">{deep.beyond.map(b => <li key={b.title}><a href="#parent-explore"><span><strong>{b.title}</strong><span>{b.about}</span></span><ChevronRight size={18} aria-hidden="true"/></a></li>)}</ul>
    {atlas && <AtlasRecord atlas={atlas} open={open.has('atlas')} onToggle={() => toggle('atlas')}/>}
    {deep.references.length > 0 && <h2 className="inquiry-h2">Scientific references</h2>}
    {isLive && <p className="step-hint">Composed just now by Claude from the Knowledge Atlas record. Please check anything important before you rely on it.</p>}
    <ul className="references">{deep.references.map(r => <li key={r.name}><strong>{r.name}</strong><span>{r.about}</span><a className="text-link" href={r.href} target="_blank" rel="noopener noreferrer">Visit resource <ExternalLink size={14}/></a></li>)}</ul>
    <p className="for-you-note"><Heart size={18} aria-hidden="true"/><span>This understanding is for you. Your child need not encounter all of it today. Let the conversation grow naturally.</span></p>
    <button type="button" className="continue-button" onClick={() => setView('inquiry')}>Return to inquiry</button>
  </section>

  if (view === 'for-you') return <section className="inquiry-screen" aria-labelledby="for-you-title">
    <p className="inquiry-crumbs">Living inquiry / {concept?.concept.label ?? 'Your wonder'}</p>
    <div className="for-you-head"><div><h1 id="for-you-title">For you</h1><p>Deepen your own understanding.</p></div><span className="tool-icon big" aria-hidden="true"><Lightbulb size={26}/></span></div>
    {(draft || deep?.status === 'draft') && <p className="draft-label">Founder preview · draft knowledge, not yet reviewed</p>}
    {wonderCard('Understanding the wonder')}
    <Fold id="essential" title="The essential understanding" icon={<Lightbulb size={20}/>} open={!open.has('essential-closed')} onToggle={() => toggle('essential-closed')}>
      <p>{understanding ?? ('note' in (shown?.parent ?? {}) ? shown?.parent.note : 'There is no checked explanation for this exact wonder yet.')}</p>
      {parent?.answer && parent.understanding && <p className="step-hint">{parent.understanding}</p>}
    </Fold>
    {parent?.showFirst && <Fold id="show-first" title="Something to show first" icon={<Eye size={20}/>} open={open.has('show-first')} onToggle={() => toggle('show-first')}><p>{parent.showFirst}</p></Fold>}
    {parent?.tryTogether && <Fold id="try" title="Something to try together" icon={<Telescope size={20}/>} open={open.has('try')} onToggle={() => toggle('try')}><p>{parent.tryTogether}</p></Fold>}
    {parent?.conversationExample && <Fold id="talk" title="How it might sound in conversation" icon={<Languages size={20}/>} open={open.has('talk')} onToggle={() => toggle('talk')}><p>{parent.conversationExample}</p></Fold>}
    {parent?.commonIdea ? <>
      <h2 className="inquiry-h2">Common misconceptions</h2>
      <div className="misconceptions">{parent.commonIdea.split(/(?<=[.;])\s+/).filter(Boolean).map(idea => <p key={idea}>{idea}</p>)}</div>
    </> : atlas?.misconception && <>
      <h2 className="inquiry-h2">Common misconceptions</h2>
      <div className="misconceptions"><div><p className="mis-idea">{atlas.misconception}</p>{atlas.understanding && <p className="mis-actually">{atlas.understanding}</p>}</div></div>
    </>}
    {atlas && <AtlasRecord atlas={atlas} open={open.has('atlas')} onToggle={() => toggle('atlas')}/>}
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
    {isLive ? <p className="draft-label">Founder preview · composed just now by Claude from the Knowledge Atlas, not reviewed</p>
      : (draft || deep?.status === 'draft') && <p className="draft-label">Founder preview · draft knowledge, not yet reviewed</p>}
    {liveState === 'composing' && !deep && <p className="step-hint" role="status">Preparing the full wonder from the Knowledge Atlas… this can take a minute.</p>}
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
        {deep?.safety && <p className="notice guide-safety">{deep.safety}</p>}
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
      {deep?.words ? <><p className="word-list">{deep.words.list.join(' · ')}</p>{deep.words.example && <p className="step-hint">“{deep.words.example}”</p>}</>
        : parent?.vocabulary?.length ? <><p className="word-list">{parent.vocabulary.join(' · ')}</p>{parent.conversationExample && <p className="step-hint">“{parent.conversationExample}”</p>}</>
        : atlas?.vocabulary.terms.length ? <><p className="word-list">{atlas.vocabulary.terms.join(' · ')}</p>{atlas.vocabulary.example && <p className="step-hint">“{atlas.vocabulary.example}”</p>}</> : gap('words')}
    </Tool>
    <Tool id="read" icon={<BookOpen size={20}/>} title="Read & Discover" sub="Books, stories and reference materials." open={open} toggle={toggle}>
      {deep ? <><p>Picture books, knowledge books, free libraries, field guides and poetry connected to this wonder.</p><button type="button" className="text-link" onClick={() => setView('read')}>Open the reading list <ArrowRight size={16}/></button></>
        : repoBooks.length ? <><p className="step-hint">From our reading repository · discovery candidates, not yet checked</p><ul className="read-list read-list-compact">{repoBooks.map(b => <li key={b.id}><BookCover title={b.title} by={b.by}/><div className="saved-row"><div><strong>{b.title}</strong>{b.by && <span className="read-by">{b.by}</span>}</div><SaveButton kind="book" title={b.title} by={b.by} href={b.href}/></div></li>)}</ul></>
        : list(toolkit.read, 'books or stories')}
    </Tool>
    <Tool id="observe" icon={<Telescope size={20}/>} title="Observe & Experience" sub="Discover through real-world encounters." open={open} toggle={toggle}>
      {parent?.tryTogether && <p>{parent.tryTogether}</p>}
      {!parent?.tryTogether && atlas?.encounter && <><p><strong>An encounter.</strong> {atlas.encounter}</p>{atlas.guidance && <p className="step-hint">{atlas.guidance}</p>}{atlas.representation && <p className="step-hint">A model to try: {atlas.representation}</p>}</>}
      {atlas?.safety && <p className="notice">{atlas.safety}</p>}
      {(toolkit.observe.length || (!parent?.tryTogether && !atlas?.encounter)) ? list(toolkit.observe, 'experiences') : null}
    </Tool>
    <Tool id="problems" icon={<Puzzle size={20}/>} title="Problems & projects" sub="Investigate a real problem, or take on a project." open={open} toggle={toggle}>
      {registryProblems.length || registryProjects.length || deep?.problem || linkedResources.length ? <>
        {registryProblems.length > 0 && <RegistryProblems key={registryProblems[0].id} problems={registryProblems}/>}
        {!registryProblems.length && deep?.problem && <ProblemCard problem={deep.problem} note={isLive ? 'Composed just now by Claude · not reviewed' : 'Draft, not yet reviewed'}/>}
        {registryProjects.length > 0 && <><p className="step-hint">Projects from the project registry · draft</p>
          <ul className="tool-list stack-list">{registryProjects.slice(0, 3).map(pj => <li key={pj.id}><strong>{pj.title}</strong><span>{pj.question}</span>{pj.safety && <span>{pj.safety}</span>}<span className="step-hint">{pj.disciplines}{pj.expression ? ' · Make: ' + pj.expression : ''}</span></li>)}</ul></>}
        {linkedResources.length > 0 && <>
          <p className="step-hint">Resources to explore</p>
          <ul className="tool-list stack-list">{linkedResources.slice(0, 4).map(r => <li key={r.id}>
            <strong>{r.title}</strong><span>{r.about}</span>
            <span className="step-hint">{sourceName(r.source)}{r.audience ? ' · ' + r.audience : ''}</span>
            <a className="text-link" href={r.href} target="_blank" rel="noopener noreferrer">Visit {sourceName(r.source).split(' (')[0]} <ExternalLink size={14}/></a>
          </li>)}</ul>
          <p className="step-hint">Hosted outside Living Learning Compass; please preview before sharing.</p>
        </>}
      </> : gap('problems or projects')}
    </Tool>
    <Tool id="express" icon={<Palette size={20}/>} title="Expression Studio" sub="Draw, narrate, create and express." open={open} toggle={toggle}>
      {deep?.projects?.length ? <>{deep.projects.map(p => <p key={p.title}><strong>{p.title}</strong> · {p.question}</p>)}<button type="button" className="text-link" onClick={() => { setProject(deep.projects![0].title); setView('project') }}>Open the project <ArrowRight size={16}/></button></> : (toolkit.express.length > 0 || !wonderGames.length) && list(toolkit.express, 'expression ideas')}
      {wonderGames.length > 0 && <><p className="step-hint">A game to play</p><ul className="tool-list stack-list">{wonderGames.map(g => <li key={g.id}><strong>{g.title}</strong><span>{g.invite}</span><a className="text-link" href={'#games/' + g.id}>How to play <ArrowRight size={16}/></a></li>)}</ul></>}
    </Tool>
    <Tool id="art" icon={<Music size={20}/>} title="Art & Music" sub="Encounter beauty through different forms." open={open} toggle={toggle}>
      {artAndMusic.length ? <>
        <p className="step-hint">From our reading repository · discovery candidates; works and notes as recorded, concept match drafted by Claude</p>
        <ul className="tool-list stack-list">{artAndMusic.slice(0, 6).map(a => <li key={a.id}>
          <ArtImage href={a.href} work={a.work}/>
          <div className="saved-row"><strong>{a.work}</strong><SaveButton kind={/music|sound|song|raga|recording/i.test(a.kind) ? 'music' : 'picture'} title={a.work} by={a.by} href={a.href}/></div><span>{a.by} · {a.kind}</span><span className="step-hint">{a.note}{a.parentPreview ? ' · please preview first' : ''}</span>
          {a.href && <a className="text-link" href={a.href} target="_blank" rel="noopener noreferrer">View at the museum <ExternalLink size={14}/></a>}
        </li>)}</ul>
        <p className="step-hint">Artistic interpretation, not scientific evidence, unless marked as a recording. Listen or look together; there is nothing to answer.</p>
        {toolkit.art.length > 0 && list(toolkit.art, 'art or music')}
      </> : list(toolkit.art, 'art or music')}
    </Tool>
    <Tool id="watch" icon={<PlayCircle size={20}/>} title="Watch & Listen" sub="Visual and auditory discoveries." open={open} toggle={toggle}>
      {watchAndListen.length ? <>
        <p className="step-hint">From our resource library · links to the makers’ own pages; not yet watched or checked. Please preview before sharing.</p>
        <ul className="tool-list stack-list">{watchAndListen.slice(0, 6).map(w => <li key={w.id}>
          <div className="saved-row"><strong>{w.title}</strong><SaveButton kind={w.kind === 'video' ? 'video' : 'music'} title={w.title} by={w.provider} href={w.href}/></div>
          <span>{w.provider} · {w.kind === 'video' ? 'Video' : 'Listening'}</span>
          <span className="step-hint">{w.note}{w.parentPreview ? ' · please watch first' : ''}{w.access ? ' · ' + w.access : ''}</span>
          <a className="text-link" href={w.href} target="_blank" rel="noopener noreferrer">{w.kind === 'video' ? 'Watch on their site' : 'Listen on their site'} <ExternalLink size={14}/></a>
        </li>)}</ul>
        <p className="step-hint">Nothing plays here by itself. Choose together whether to watch or listen.</p>
        {toolkit.watch.length > 0 && list(toolkit.watch, 'videos or recordings')}
      </> : list(toolkit.watch, 'videos or recordings')}
    </Tool>
    <Tool id="connections" icon={<Network size={20}/>} title="Learning connections" sub="Discover the wider landscape of knowledge." open={open} toggle={toggle}>
      {deep?.connections ? <><p>{deep.connections.disciplines.map(d => d.name).slice(0, 6).join(' · ')} and more.</p><button type="button" className="text-link" onClick={() => setView('connections')}>Open learning connections <ArrowRight size={16}/></button></>
        : atlas ? <AtlasLinks atlas={atlas}/>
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

function HubDiagram({ centre, centreSub = 'Living encounter', nodes }: { centre: string; centreSub?: string; nodes: { label: string; sub: string }[] }) {
  const tones = ['#E8EBDD', '#DDE8F3', '#EFEAF3', '#E8EBDD', '#DDE8F3', '#EFEAF3']
  return <svg viewBox="0 0 320 300" className="hub" role="img" aria-label={centre + ' connects to ' + nodes.map(n => n.label).join(', ')}>
    {nodes.map((n, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / nodes.length; const x = 160 + 112 * Math.cos(a), y = 150 + 112 * Math.sin(a)
      return <g key={n.label}><line x1="160" y1="150" x2={x} y2={y} stroke="#B9C2A6"/><rect x={x - 42} y={y - 20} width="84" height="40" rx="10" fill={tones[i % 6]}/>
        <text x={x} y={y - 3} textAnchor="middle" fontSize="11" fontWeight="600" fill="#34443C">{n.label}</text><text x={x} y={y + 11} textAnchor="middle" fontSize="9" fill="#66756B">{n.sub}</text></g> })}
    <circle cx="160" cy="150" r="44" fill="#F7F6EF" stroke="#B9C2A6"/>
    <text x="160" y="148" textAnchor="middle" fontSize="12" fontWeight="600" fill="#34443C">{centre}</text><text x="160" y="163" textAnchor="middle" fontSize="9" fill="#66756B">{centreSub}</text>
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

function ForcesDiagram() {
  const arrow = (x2: number, y2: number, label: string, lx: number, ly: number) => <g><line x1="160" y1="100" x2={x2} y2={y2} stroke="#66756B" strokeWidth="1.5" markerEnd="url(#arrowhead)"/><text x={lx} y={ly} textAnchor="middle" fontSize="11" fill="#34443C">{label}</text></g>
  return <svg viewBox="0 0 320 200" className="hub" role="img" aria-label="Four forces on a flying object: lift up, weight down, thrust forward, drag backward">
    <defs><marker id="arrowhead" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#66756B"/></marker></defs>
    {arrow(160, 30, 'Lift', 160, 22)}{arrow(160, 170, 'Weight', 160, 190)}{arrow(260, 100, 'Thrust', 290, 104)}{arrow(60, 100, 'Drag', 30, 104)}
    <path d="M140 100 L160 92 L180 100 L160 108 Z" fill="#8FA376"/>
  </svg>
}

function SymmetryDiagram() {
  return <svg viewBox="0 0 320 170" className="hub" role="img" aria-label="A dragonfly drawn with a vertical line of symmetry through its body">
    <ellipse cx="110" cy="60" rx="52" ry="14" fill="#E8EBDD" stroke="#B9C2A6"/><ellipse cx="210" cy="60" rx="52" ry="14" fill="#E8EBDD" stroke="#B9C2A6"/>
    <ellipse cx="115" cy="88" rx="46" ry="12" fill="#E8EBDD" stroke="#B9C2A6"/><ellipse cx="205" cy="88" rx="46" ry="12" fill="#E8EBDD" stroke="#B9C2A6"/>
    <rect x="155" y="40" width="10" height="110" rx="5" fill="#626F46"/><circle cx="160" cy="38" r="9" fill="#4F5A38"/>
    <line x1="160" y1="10" x2="160" y2="165" stroke="#6A4E7F" strokeDasharray="4 4"/><text x="200" y="160" fontSize="10" fill="#66756B">Line of symmetry</text>
  </svg>
}

// The canonical concept record from the Master Knowledge Atlas, shown to the parent as reference (never a test).
function AtlasRecord({ atlas, open, onToggle }: { atlas: ConceptBase; open: boolean; onToggle: () => void }) {
  return <div className="tool-card">
    <button type="button" className="fold-head" aria-expanded={open} onClick={onToggle}>
      <span aria-hidden="true"><Network size={18}/></span><strong>From the Knowledge Atlas</strong>{open ? <ChevronUp size={20} aria-hidden="true"/> : <ChevronDown size={20} aria-hidden="true"/>}
    </button>
    {open && <div className="tool-body atlas-record">
      <p className="step-hint">{atlas.label} · {atlas.conceptId.replace(/^[a-z-]+:/, '')}{atlas.domain ? ' · ' + atlas.domain : ''}</p>
      {atlas.understanding && <p><strong>Understanding.</strong> {atlas.understanding}</p>}
      {atlas.offering69 && <p><strong>Around 6–9.</strong> {atlas.offering69}</p>}
      {atlas.evidence && <p><strong>What understanding can look like.</strong> {atlas.evidence} <span className="step-hint">Something to notice, never a test.</span></p>}
      <AtlasLinks atlas={atlas}/>
      <p className="draft-label">Teaching record from Notion · draft, not yet reviewed</p>
    </div>}
  </div>
}

function AtlasLinks({ atlas }: { atlas: ConceptBase }) {
  const near = alongside(atlas.conceptId)
  return <ul className="tool-list">
    {atlas.supportedBy.length > 0 && <li><strong>Builds on</strong><span>{atlas.supportedBy.map(x => x.label).join(' · ')}</span></li>}
    {atlas.supports.length > 0 && <li><strong>Leads towards</strong><span>{atlas.supports.map(x => x.label).join(' · ')}</span></li>}
    {atlas.transfer && <li><strong>Connects with</strong><span>{atlas.transfer.replace(/;\s*/g, ' · ')}</span></li>}
    {(atlas.related?.length ?? 0) > 0 && <li><strong>Across the Atlas</strong><span>{atlas.related!.map(x => x.label).join(' · ')}</span></li>}
    {near.length > 0 && <li><strong>Explored alongside</strong><span>{near.map(x => x.label).join(' · ')}</span></li>}
  </ul>
}

// The founder's problems for this concept, one at a time.
function RegistryProblems({ problems }: { problems: Problem[] }) {
  const [at, setAt] = useState(0)
  return <><ProblemCard problem={problems[at]} note="From the problem registry · draft"/>
    {problems.length > 1 && <button type="button" className="text-link games-link" onClick={() => setAt((at + 1) % problems.length)}>Another problem <ChevronRight size={16} aria-hidden="true"/></button>}</>
}

// One everyday problem to investigate together (problem-based learning, ages 6–9).
function ProblemCard({ problem, note }: { problem: { title: string; situation: string; investigate: string[]; tryIdeas: string[]; connects: string; safety?: string }; note: string }) {
  return <div className="problem-card">
    <p className="step-hint">{note}</p>
    <p><strong>{/[.?!]$/.test(problem.title) ? problem.title : problem.title + '.'}</strong> {problem.situation}</p>
    {problem.investigate.length > 0 && <><p className="step-hint">To investigate together</p><ul className="atlas-questions">{problem.investigate.map(q => <li key={q}>{q}</li>)}</ul></>}
    {problem.tryIdeas.length > 0 && <><p className="step-hint">Things to try</p><ul className="atlas-questions">{problem.tryIdeas.map(q => <li key={q}>{q}</li>)}</ul></>}
    {problem.safety && <p className="notice">{problem.safety}</p>}
    <p className="step-hint">Connects: {problem.connects}</p>
  </div>
}

