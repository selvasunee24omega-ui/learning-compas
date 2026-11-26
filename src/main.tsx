import { createRoot } from "react-dom/client"
import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import { BookOpen, ChevronRight, Compass, Eye, House, Leaf, MessageCircle, Plus, Sprout, Sun, Telescope, Upload } from 'lucide-react'
import { dateKey, hints, journalStore, prepareImage, readable, steps } from './journal'
import type { Journal } from './journal'
import './style.css'
import { enrich } from './pedagogy'
import type { AgeBand, Intent } from './inquiry'

const routes = [
  ['today', 'Today', House], ['observe', 'Observe', Eye], ['wonder', 'Wonder', MessageCircle],
  ['explore', 'Explore', Telescope], ['library', 'Library', BookOpen],
] as const
const prompts = [
  ['Follow a shadow', 'Look at the shadows around your home today. Can you find one that changes shape? What do you think is making it change?'],
  ['Listen to the wind', 'Stand quietly near a window or outdoors. Which sounds come and go? What moves just before you hear them?'],
  ['Look closely at a leaf', 'Pick two fallen leaves. How are their edges, colours and lines alike? Where do they differ?'],
  ['Watch a drop of water', 'Put a drop of water on a plate and another on a leaf. What do you notice when you tilt each one?'],
]
const getRoute = () => location.hash.slice(1) || 'today'
const readText = (data: FormData, key: string) => String(data.get(key) ?? '').trim()
const makeQuestion = (title: string, date = dateKey()) => ({ id: crypto.randomUUID(), title, date })
const kinds = ['All', 'Observations', 'Questions', 'Explorations', 'Discoveries', 'Photos & drawings'] as const
type Kind = typeof kinds[number]

function PageHeading({ label, title, children }: {label: string; title: string; children: ReactNode}) {
  return <header className="page-heading"><p className="eyebrow">{label}</p><h1>{title}</h1><p>{children}</p></header>
}
function Field({ name, label, placeholder, multiline, required, type = 'text', value }: {name: string; label: string; placeholder?: string; multiline?: boolean; required?: boolean; type?: string; value?: string}) {
  return <label className="field"><span>{label}</span>{multiline ? <textarea name={name} placeholder={placeholder} required={required} rows={3}/> : <input name={name} type={type} defaultValue={value} placeholder={placeholder} required={required}/>}</label>
}
function PhotoField({ onChange }: {onChange: (photo: string, pending: boolean) => void}) {
  const [photo, setPhoto] = useState('')
  const [error, setError] = useState('')
  const sequence = useRef(0)
  const input = useRef<HTMLInputElement>(null)
  async function change(event: ChangeEvent<HTMLInputElement>) {
    const version = ++sequence.current
    const file = event.target.files?.[0]
    setError('')
    setPhoto('')
    onChange('', Boolean(file))
    if (!file) return
    try {
      const result = await prepareImage(file)
      if (version !== sequence.current) return
      setPhoto(result)
      onChange(result, false)
    } catch {
      if (version !== sequence.current) return
      setError('This image could not be opened. Try a JPEG or PNG.')
      onChange('', false)
    }
  }
  return <div className="photo-field">
    <label className="field"><span><Upload size={17}/> Add a photo or a picture of a drawing <small>(optional)</small></span><input ref={input} type="file" accept="image/jpeg,image/png" onChange={change}/></label>
    {error && <p role="alert">{error}</p>}
    {photo && <><img className="entry-photo" src={photo} alt="Selected journal attachment"/><button type="button" className="text-link" onClick={() => {if (input.current) input.current.value = ''; setPhoto(''); onChange('', false)}}>Remove image</button></>}
  </div>
}
function Form({ children, action, save, attachments = false }: {children?: ReactNode; action: string; save: (data: FormData, photo?: string) => void; attachments?: boolean}) {
  const [error, setError] = useState('')
  const [image, setImage] = useState({photo:'', pending:false})
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (image.pending) return
    setError('')
    try {
      save(new FormData(event.currentTarget), image.photo || undefined)
      event.currentTarget.reset()
    }
    catch (error) {
      setError(error instanceof DOMException ? 'The browser could not save this entry. Try removing the image or freeing some browser storage.' : error instanceof Error ? error.message : 'This entry could not be saved.')
    }
  }
  return <form className="journal-form" onSubmit={submit}>{children}
    {attachments && <PhotoField onChange={(photo, pending) => setImage({photo, pending})}/>}
    {error && <p className="error" role="alert">{error}</p>}
    <button className="button" disabled={image.pending}>{action}</button>
  </form>
}
function InquiryInvitation({ draftId, title, prior, save, attach }: {draftId:string; title: string; prior: boolean; save: (notes: string[]) => void; attach: (photo: string) => void}) {
  const contextKey='learning-compass.draft.context.v1.'+draftId
  const restored=useRef((()=>{try{return JSON.parse(sessionStorage.getItem(contextKey)??'{}')}catch{return {}}})()).current
  const [ageBand,setAgeBand] = useState<AgeBand>(['unknown','0-3','3-6','6-9','9-12','12-15','15-18'].includes(restored.ageBand)?restored.ageBand:'unknown')
  const [intent,setIntent] = useState<Intent|undefined>(restored.intent==='explain'?'explain':undefined)
  const [adultPresent,setAdultPresent] = useState(restored.adultPresent===true)
  const [readiness,setReadiness] = useState<'unknown'|'concrete'|'abstract'>(['concrete','abstract'].includes(restored.readiness)?restored.readiness:'unknown')
  const [index,setIndex] = useState(Number.isInteger(restored.index)&&restored.index>=0?Number(restored.index):0)
  const draftKey='learning-compass.draft.v1.'+draftId
  const [note,setNote] = useState(()=>{try{return sessionStorage.getItem(draftKey)??''}catch{return ''}})
  function updateNote(value:string){setNote(value);try{if(value){sessionStorage.setItem(contextKey,JSON.stringify({ageBand,intent,adultPresent,readiness,index}));sessionStorage.setItem(draftKey,value)}else{sessionStorage.removeItem(draftKey);sessionStorage.removeItem(contextKey)}}catch{setError('Draft storage unavailable; save before leaving.')}}
  useEffect(()=>{if(!note.trim())return;const guard=(event:MouseEvent)=>{const a=(event.target as Element)?.closest?.('a[href^="#"]');if(a&&!window.confirm('Leave without saving your note?')){event.preventDefault();event.stopPropagation()}};document.addEventListener('click',guard,true);return ()=>document.removeEventListener('click',guard,true)},[note])
  const [error,setError] = useState('')
  const [paused,setPaused] = useState(false)
  useEffect(()=>{if(!note.trim())return;const warn=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue=''};window.addEventListener('beforeunload',warn);return ()=>window.removeEventListener('beforeunload',warn)},[note])
  const decision = enrich({text:title,ageBand,readiness,adultPresent,intent,priorEvidence:false,hazard:'unknown'})
  const choices = [decision.invitation,...decision.alternatives]
  const invitation = choices[index] ?? choices[0]
  if (paused) return <section className="collection"><h2>We can come back anytime.</h2><p>Your question is still here.</p><a className="text-link" href="#wonder">Return to our questions</a></section>
  return <section className="collection" aria-label="One inquiry invitation">
    <p className="eyebrow">One little invitation</p><h2>{invitation.prompt}</h2>
    {decision.canRecord && invitation.intent !== 'wait' && invitation.intent !== 'reflect' && <form className="journal-form" onSubmit={event=>{
      event.preventDefault()
      if (!note.trim()) return
      try { save(steps.map((_,i)=>i===invitation.legacySlot?note.trim():'')); updateNote('') } catch {setError('This note could not be saved. Your words are still here.')}
    }}><label className="field"><span>Keep a note (optional)</span><textarea rows={3} value={note} onChange={event=>updateNote(event.target.value)}/></label>
    {error && <p role="alert">{error}</p>}<button className="button" disabled={!note.trim()}>Save note</button></form>}
    {choices.length>1 && <button type="button" className="text-link" disabled={!!note.trim()} onClick={()=>setIndex((index+1)%choices.length)}>Another possibility</button>}
    <button type="button" className="text-link" disabled={!!note.trim()} onClick={()=>setPaused(true)}>Leave this wonder open</button>
    {note.trim() && <p>Save your note or clear it before changing direction.</p>}
    {decision.invitation.id!=='safety' && <details><summary>For the parent</summary><p>{invitation.rationale} {prior && 'You have earlier journal notes you can revisit.'} These are options, not steps to finish.</p>
    <label className="field"><span>Age range (optional)</span><select disabled={!!note.trim()} value={ageBand} onChange={e=>{setAgeBand(e.target.value as AgeBand);setIndex(0)}}>{['unknown','0-3','3-6','6-9','9-12','12-15','15-18'].map(b=><option key={b} value={b}>{b==='unknown'?'Not specified':b}</option>)}</select></label>
    {ageBand!=='unknown' && ageBand!=='0-3' && <label className="field"><span>What would help right now? (optional)</span><select disabled={!!note.trim()} value={readiness} onChange={e=>{setReadiness(e.target.value as typeof readiness);setIndex(0)}}><option value="unknown">Not sure</option><option value="concrete">Something concrete</option><option value="abstract">Discuss ideas and reasons</option></select></label>}
    {ageBand==='0-3' && <label><input type="checkbox" checked={adultPresent} disabled={!!note.trim()} onChange={e=>{setAdultPresent(e.target.checked);setIndex(0)}}/> I am observing alongside my child</label>}
    <button type="button" className="text-link" disabled={!!note.trim()} onClick={()=>{setIntent('explain');setIndex(0)}}>Help me explain</button>
    <button type="button" className="text-link" disabled={!!note.trim()} onClick={()=>{setIntent(undefined);setIndex(0)}}>Return to observing</button></details>}
    {decision.canRecord && invitation.intent!=='wait' && invitation.intent!=='reflect' && !note.trim() && <details><summary>Add a picture (optional)</summary><p>Only attach a picture you have permission to keep. Avoid identifying or private images.</p><Form action="Save attachment" attachments save={(_,photo)=>{if(!photo)throw Error('Choose a picture first.');attach(photo)}}/></details>}
  </section>
}
function App() {
  const [route, setRoute] = useState(getRoute)
  const [journal, setJournal] = useState(() => journalStore.read())
  const [filter, setFilter] = useState<Kind>('All')
  const [message, setMessage] = useState('')
  const main = useRef<HTMLElement>(null)
  const [section, selected] = route.split('/')
  const question = journal.questions.find(item => item.id === selected)
  const date = new Date()
  const [promptTitle, prompt] = prompts[(date.getDate() - 1) % prompts.length]
  const carrying = journal.questions
  useEffect(() => {
    function change() {
      const next = getRoute()
      setRoute(next)
      if (next.startsWith('library/')) setFilter('All')
      main.current?.focus()
      window.scrollTo(0, 0)
    }
    function sync(event: StorageEvent) { if (event.key==='learning-compass.journal.v1'||event.key===null) {try {setJournal(journalStore.read())} catch {setMessage('Journal storage changed and needs recovery. Your existing data has not been overwritten.')}} }
    window.addEventListener('hashchange', change)
    window.addEventListener('storage', sync)
    return () => { window.removeEventListener('hashchange', change); window.removeEventListener('storage', sync) }
  }, [])
  useEffect(() => {
    if (section === 'library' && selected) document.getElementById('entry-' + selected)?.scrollIntoView({ block: 'nearest' })
  }, [section, selected])
  function commit(update: (latest: Journal) => Journal, next: string, notice: string) {
    const updated = update(journalStore.read())
    journalStore.write(updated)
    setJournal(updated)
    setFilter('All')
    setMessage(notice)
    location.hash = next
  }
  const questionRows = (items: Journal['questions']) => <div className="question-rows">{items.map(item => <a className="question-row" key={item.id} href={'#explore/' + item.id}><MessageCircle size={17}/><span>{item.title}</span><ChevronRight size={17}/></a>)}</div>
  const entries = [
    ...journal.observations.map(item => ({...item, kind:'Observations', label:'Observation', summary:item.senses || item.place, detail:<><p>{item.place}</p><p>{item.senses}</p>{item.surprise && <p><strong>What surprised us</strong> {item.surprise}</p>}{item.question && <p><strong>What we wondered</strong> {item.question}</p>}</>})),
    ...journal.questions.map(item => ({...item, photo:undefined, kind:'Questions', label:'Question', summary:'', detail:<a className="text-link" href={'#explore/' + item.id}>Explore this question</a>})),
    ...journal.explorations.flatMap(item => {
      const title = journal.questions.find(question => question.id === item.questionId)?.title ?? 'Our exploration'
      const entry = {...item, title, kind:'Explorations', label:'Exploration', summary:item.notes[5] || item.notes.find(Boolean) || '', detail:<dl>{steps.map((step, i) => item.notes[i] && <div key={step}><dt>{step}</dt><dd>{item.notes[i]}</dd></div>)}</dl>}
      return item.notes[5] ? [entry, {...entry, photo:undefined, id:item.id + '-discovery', kind:'Discoveries', label:'Discovery', title:item.notes[5], summary:title}] : [entry]
    }),
  ].sort((a, b) => b.date.localeCompare(a.date))
  const recent = entries.filter(item => ['Discoveries','Observations'].includes(item.kind)).slice(0, 3)
  return <>
    <header className="site-header"><div className="header-inner">
      <a className="brand" href="#today"><span className="brand-icon"><Compass size={24} strokeWidth={1.45}/></span><span>Learning Compass<small>A FAMILY FIELD JOURNAL</small></span></a>
      <nav aria-label="Main navigation">{routes.map(([id, label, Icon]) => <a key={id} href={'#'+id} aria-current={section === id ? 'page' : undefined}><Icon size={17}/>{label}</a>)}</nav>
    </div></header>
    <main ref={main} tabIndex={-1} className="shell">
      {message && <div className="notice" role="status">{message}<button onClick={() => setMessage('')} aria-label="Dismiss message">×</button></div>}
      {section === 'today' && <>
        <header className="welcome"><p className="eyebrow"><Sun size={15}/>{date.toLocaleDateString('en', {weekday:'long',month:'long',day:'numeric'})}</p><h1>Hello, curious family.</h1><p>What might we notice together today?</p></header>
        <section className="hero" aria-labelledby="daily-title">
          <div className="hero-copy"><p className="eyebrow"><Sun size={16}/> Today’s wonder</p><h2 id="daily-title">{promptTitle}</h2><p>{prompt}</p><a className="button" href="#observe"><Eye size={18}/> Begin noticing</a></div>
          <img src="/meadow.jpg" alt="Soft morning light across a grassy meadow"/>
        </section>
        <div className="home-grid">
          <section className="home-questions"><div className="section-bar"><h2>Questions we’re carrying</h2><a className="text-link" href="#wonder"><Plus size={16}/> Add a question</a></div>
            {carrying.length ? questionRows(carrying.slice(0,3)) : <p>What did you wonder about today?</p>}
          </section>
          <aside className="activity"><img src="/leaves.jpg" alt="Green leaves in soft light"/><div><p className="eyebrow"><Leaf size={14}/> A small thing to try</p><h2>A leaf’s hidden lines</h2><p>Place a fallen leaf under paper and rub gently with the side of a crayon. Look closely at the pattern that appears.</p><a className="text-link" href="#observe">Record what you notice</a></div></aside>
        </div>
        <section className="recent"><div className="section-bar"><h2>Recent discoveries</h2><a className="text-link" href="#library">Open the library <ChevronRight size={16}/></a></div><div className="recent-grid">{recent.map(item => <a key={item.id} href={'#library/' + item.id}><Sprout size={20}/><span className="eyebrow">{item.label} · {readable(item.date)}</span><h3>{item.title}</h3></a>)}</div></section>
      </>}
      {section === 'observe' && <>
        <PageHeading label="Observe" title="Make a field note">Slow down and put what you noticed into your own words.</PageHeading>
        <Form action="Save observation" attachments save={(data, photo) => {
          const title = readText(data,'title')
          if (!title) throw new Error('Tell us what you noticed.')
          const date = readText(data, 'date')
          const question = readText(data, 'question')
          const observation = { id:crypto.randomUUID(), title, date, photo, question, place:readText(data,'place'), senses:readText(data,'senses'), surprise:readText(data,'surprise') }
          commit(latest => ({ ...latest, observations:[observation, ...latest.observations], questions:question ? [{...makeQuestion(question, date), observationId:observation.id}, ...latest.questions] : latest.questions }), 'library/' + observation.id, 'Observation saved.')
        }}>
          <Field name="title" label="What did we notice?" placeholder="A tiny trail of ants" required/>
          <div className="field-row"><Field name="place" label="Where did we notice it?" placeholder="On the garden wall"/><Field name="date" label="Date" type="date" required value={dateKey()}/></div>
          <Field name="senses" label="What did it look, sound, feel or behave like?" multiline/>
          <Field name="surprise" label="What surprised us?" multiline/>
          <Field name="question" label="Did a question come up? (optional)" placeholder="Where were the ants going?"/>
        </Form>
      </>}
      {section === 'wonder' && <>
        <PageHeading label="Wonder" title="Keep a question">Write down a question in your child’s own words. You can come back to it anytime.</PageHeading>
        <Form action="Save question" save={(data) => {
          const title = readText(data,'title')
          if (!title) throw new Error('Write the question you want to keep.')
          commit(latest => ({...latest, questions:[makeQuestion(title), ...latest.questions]}), 'wonder', 'Question saved.')
        }}><Field name="title" label="What are we wondering?" placeholder="Why do some leaves have different shapes?" required/></Form>
        <section className="collection"><h2>Our questions</h2>{questionRows(journal.questions)}</section>
      </>}
      {section === 'explore' && <>
        <PageHeading label="Explore" title={question?.title ?? 'Follow a question'}>{question ? 'Try one small thing together. You can save your notes and return to the question later.' : 'Pick a question to explore together.'}</PageHeading>
        {question ? <><InquiryInvitation draftId={question.id} key={question.id} title={question.title} prior={journal.explorations.some(item => item.questionId === question.id)} save={notes => {
          const exploration = {id:crypto.randomUUID(), date:dateKey(), questionId:question.id, notes}
          commit(latest => ({...latest, explorations:[exploration, ...latest.explorations], questions:notes[6] ? [makeQuestion(notes[6]), ...latest.questions] : latest.questions}), 'library/' + exploration.id, 'Exploration saved.')
        }} attach={photo=>{const exploration={id:crypto.randomUUID(),date:dateKey(),questionId:question.id,notes:steps.map(()=>''),photo};commit(latest=>({...latest,explorations:[exploration,...latest.explorations]}),'library/'+exploration.id,'Attachment saved.')}}/></> : questionRows(journal.questions)}
      </>}
      {section === 'library' && <>
        <PageHeading label="Discovery library" title="Our field journal">Revisit the things you noticed, the questions you kept and what you found along the way.</PageHeading>
        <div className="filters" aria-label="Filter journal">{kinds.map(kind => <button key={kind} aria-pressed={filter === kind} onClick={() => {setFilter(kind); if (selected) location.hash = 'library'}}>{kind}</button>)}</div>
        <section className="timeline" aria-label="Journal entries">
          {entries.filter(entry => filter === 'All' || (filter === 'Photos & drawings' ? entry.photo : entry.kind === filter)).map(entry => <details id={'entry-' + entry.id} key={entry.id + (entry.id === selected ? '-selected' : '')} open={entry.id === selected || undefined}><summary><span className="eyebrow">{entry.label} · {readable(entry.date)}</span><strong>{entry.title}</strong><ChevronRight size={19}/></summary><div className="entry-detail">{entry.detail}{entry.photo && <img className="entry-photo" src={entry.photo} alt={'Journal attachment for ' + entry.title}/>}</div></details>)}
          {filter === 'Photos & drawings' && !entries.some(entry => entry.photo) && <p>Photos and pictures of drawings you attach to entries will appear here.</p>}
        </section>
      </>}
      {!routes.some(([id]) => id === section) && <PageHeading label="Field journal" title="Page not found"><a href="#today">Return to Today</a></PageHeading>}
    </main>
    <footer><div><Compass size={18}/> Learning Compass</div><span>Your journal entries are saved in this browser.</span></footer>
  </>
}

const root=createRoot(document.getElementById('root')!)
try {journalStore.read();root.render(<App/>)} catch {root.render(<main role="alert"><h1>Journal needs recovery</h1><p>Your stored data has not been overwritten. Please keep this browser's storage intact and seek technical help before continuing.</p><button onClick={()=>{const raw=journalStore.exportRaw();if(raw===null)return;const url=URL.createObjectURL(new Blob([raw],{type:'application/octet-stream'}));const a=document.createElement('a');a.href=url;a.download='journal-recovery.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}}>Export private recovery copy</button><p>Keep this file private; it may contain family observations and images.</p></main>)}
