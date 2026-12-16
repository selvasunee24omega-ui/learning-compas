import { LocalFamily, useLocalChild, type ScopedJournal } from './local-family'
import { ParentExplore } from './ParentExplore'
import { SavedLibrary } from './SavedLibrary'
import { Games } from './games'
import { games } from './pbl'
import {contextualLibraryOptions} from './question-led/contextualLibrary'
import {libraryMedia} from './pedagogy'
import type {LibraryDetail} from './pedagogy'
import {VerifiedVisual} from './VerifiedVisual'
import {reviewedConcept as visualConcept} from './question-led/reviewedConcept'
import { ExperienceShell } from './experience-shell'
import { QuestionScreen } from './question-screen'
import { founderDraftConcepts } from './question-led/founderDrafts'
import { packConcepts } from './question-led/questionCollection'
import { contextualQuestions, reviewedContextualQuestions } from './contextual-questions'
import { feedbackLabels } from './thinking-practices'
import type { FeedbackStatus } from './thinking-practices'
import { createRoot } from "react-dom/client"
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import { BookOpen, ChevronRight, Compass, Eye, Heart, House, Leaf, Library, Menu, MessageCircle, Plus, Sprout, Sun, Telescope, Upload, X } from 'lucide-react'
import { CaptureWonder, CloserToWonder, LogoMark, TodayHome } from './today-home'
import { appendUnderstanding, deleteUnderstanding, recallUnderstanding, understandingJourney, understandingKinds, dateKey, downloadJournal, parseJournalBackup, findWonders, hints, journalStore, prepareImage, readable, setWonderArchived, steps } from './journal'
import type { UnderstandingEntry, Exploration, Inquiry, InquirySource, Journal, Observation, Question } from './journal'
import { facilitationQuestions } from './facilitation'
import { expressionRegistry } from './expression'
import type { ExpressionKey } from './expression'
import { composeEncounter, eveningSkyKnowledge, routines } from './encounter'
import type { InquiryMoment, Invitation, Routine } from './encounter'
import { pilotPack, resourceKinds } from './pedagogy'
import type { Resource, ResourceKind } from './pedagogy'
import verifiedToolkit from 'virtual:compass-toolkit'
import { reproductiveInquiry, bodySafetyInquiry } from './inquiry'
import verifiedExpressions from 'virtual:compass-expression'
import { resourceKnowledge } from './question-led/trustedKnowledge'
import { contextualExpression, contextualExpressionOptions } from './question-led/contextualExpression'
import { contextualJoy, contextualJoyOptions } from './question-led/contextualJoy'
import type { JoyMode } from './joy'
import { adaptiveDecision } from './question-led/adaptiveDecision'
import { depths, releasedDepthOptions } from './question-led/conceptualDepth'
import { understandingCompass } from './question-led/understandingCompass'
import type { EvidenceKind } from './question-led/understandingCompass'
import type { Depth } from './question-led/conceptualDepth'
import '@fontsource-variable/inter/wght.css'
import './style.css'

// Navigation from the founder's mobile mockup (15 Dec 2026): Today, Explore, Journal, Library, Inner Compass.
// Observe and Wonder are capture flows reached from Today; their routes and deep links are unchanged. The
// #library address keeps the family journal (labelled Journal); the Living Library has its own route.
const routes = [
  ['today', 'Today', House], ['explore', 'Explore', Compass], ['library', 'Journal', BookOpen],
  ['living-library', 'Library', Library], ['inner-compass', 'Inner Compass', Heart],
] as const
const navOwner: Record<string,string> = {observe:'today', wonder:'today', 'parent-explore':'explore', intentions:'today', games:'today', capture:'today', closer:'today'}
const getRoute = () => location.hash.slice(1) || 'today'
const originalText = (data: FormData, key: string) => String(data.get(key) ?? '')
const readText = (data: FormData, key: string) => originalText(data, key).trim()
const inquiryRoute = (source: InquirySource) => 'explore/' + source.kind + '/' + source.id
const routineIds = Object.keys(routines) as Routine[]
const makeQuestion = (title: string, date = dateKey()) => ({ id: crypto.randomUUID(), title, date })
const kinds = ['All', 'Observations', 'Questions', 'Explorations', 'Discoveries', 'Photos & drawings'] as const
type Kind = typeof kinds[number]

function readNavigation(route: string, journal: Journal) {
  const [section, questionId, explorationId] = route.split('/')
  const legacy = section === 'explore' && questionId && journal.questions.some(item => item.id === questionId)
    ? journal.explorations.find(item => item.questionId === questionId &&
      (explorationId ? item.id === explorationId : item.resumeStep !== undefined))
    : undefined
  return { route, legacy }
}

function MomentToNotice() {
  const [skipped,setSkipped] = useState<string[]>([])
  const [dismissed,setDismissed] = useState(false)
  const [guidance,setGuidance] = useState(false)
  const [inner,setInner] = useState(false)
  const invitation = composeEncounter({words:'',moments:[],parentNoticing:inner?{lens:'inner',allowInnerOffer:true}:{},skipped:inner?[]:skipped}).invitation
  return <div className="hero-copy">
    {dismissed || !invitation ? <><p role="status">Nothing needs to be completed.</p><button type="button" onClick={()=>{setSkipped([]);setDismissed(false);setGuidance(false);setInner(false)}}>Show an invitation</button></> : <>
      <p aria-live="polite">{invitation.prompt}</p>
      <p>Enjoy it together. No question or record is needed.</p>
      <button type="button" className="button" aria-expanded={guidance} onClick={()=>setGuidance(v=>!v)}>{guidance?'Hide guidance':'Explore together'}</button>
      {guidance && <p>Follow what catches your child's attention. If they are absorbed, give them space. Stop whenever they wish.</p>}
      <button type="button" onClick={()=>{if(inner){setInner(false)}else{setSkipped(v=>[...v,invitation.id])}setGuidance(false)}}>Another invitation</button>
      <button type="button" onClick={()=>{setDismissed(true);setGuidance(false);setInner(false)}}>Not now</button>
      {inner ? <p>This is only an offer. Follow your child’s willingness; silence is not assent. Nothing needs to be shared or saved.</p> : <><button type="button" onClick={()=>{setInner(true);setGuidance(false)}}>Offer a private inner moment</button><a className="text-link" href="#observe">Record something we noticed (optional)</a><a className="text-link" href="#wonder">Follow a new wonder (optional)</a></>}
    </>}
  </div>
}

function PageHeading({ label, title, children }: {label: string; title: string; children: ReactNode}) {
  return <header className="page-heading"><p className="eyebrow">{label}</p><h1>{title}</h1><p>{children}</p></header>
}
function Field({ name, label, placeholder, multiline, required, type = 'text', value }: {name: string; label: string; placeholder?: string; multiline?: boolean; required?: boolean; type?: string; value?: string}) {
  return <label className="field"><span>{label}</span>{multiline ? <textarea name={name} placeholder={placeholder} required={required} defaultValue={value} rows={3}/> : <input name={name} type={type} defaultValue={value} placeholder={placeholder} required={required}/>}</label>
}
// Founder decision (Oct 2026) and SRS-01: no photos of the child; media capture stays off until a
// reviewed consent flow exists. Photos already saved remain visible and can still be removed.
const MEDIA_CAPTURE_ENABLED = false
function SavedPhoto({ photo, onRemove }: {photo: string; onRemove: () => void}) {
  const [kept, setKept] = useState(photo)
  if (!kept) return null
  return <div className="photo-field">
    <img className="entry-photo" src={kept} alt="Saved journal attachment"/>
    <button type="button" className="text-link" onClick={() => {setKept(''); onRemove()}}>Remove image</button>
  </div>
}
function PhotoField({ initialPhoto = '', onChange }: {initialPhoto?: string; onChange: (photo: string, pending: boolean) => void}) {
  const [photo, setPhoto] = useState(initialPhoto)
  const [error, setError] = useState('')
  const sequence = useRef(0)
  const input = useRef<HTMLInputElement>(null)
  async function change(event: ChangeEvent<HTMLInputElement>) {
    const version = ++sequence.current
    const file = event.target.files?.[0]
    setError('')
    if (!file) return
    onChange(photo, true)
    try {
      const result = await prepareImage(file)
      if (version !== sequence.current) return
      setPhoto(result)
      onChange(result, false)
    } catch {
      if (version !== sequence.current) return
      setError('This image could not be opened. Try a JPEG or PNG.')
      event.target.value = ''
      onChange(photo, false)
    }
  }
  return <div className="photo-field">
    <label className="field"><span><Upload size={17}/> Add a photo or a picture of a drawing <small>(optional)</small></span><input ref={input} type="file" accept="image/*" onChange={change}/></label>
    {error && <p role="alert">{error}</p>}
    {photo && <><img className="entry-photo" src={photo} alt="Selected journal attachment"/><button type="button" className="text-link" onClick={() => {sequence.current++; if (input.current) input.current.value = ''; setPhoto(''); onChange('', false)}}>Remove image</button></>}
  </div>
}
function Form({ children, action, save, attachments = false, initialPhoto, extraActions, reset = false }: {
  children: ReactNode
  action: string
  save: (data: FormData, photo?: string, intent?: string) => Promise<void>
  attachments?: boolean
  initialPhoto?: string
  extraActions?: (pending: boolean) => ReactNode
  reset?: boolean
}) {
  const selectedChild = useLocalChild()
  const [error, setError] = useState('')
  const [image, setImage] = useState({photo:initialPhoto ?? '', pending:false})
  const [saving, setSaving] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (image.pending || saving) return
    const form = event.currentTarget
    setSaving(true)
    setError('')
    try {
      const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null
      await save(new FormData(form), image.photo || undefined, submitter?.value)
      if (reset) form.reset()
    }
    catch (error) {
      setError(error instanceof DOMException ? 'The browser could not save this entry. Try removing the image or freeing some browser storage.' : error instanceof Error ? error.message : 'This entry could not be saved.')
    } finally {
      setSaving(false)
    }
  }
  return <form className="journal-form" onSubmit={submit}>{children}
    {attachments && !selectedChild && (MEDIA_CAPTURE_ENABLED
      ? <PhotoField initialPhoto={initialPhoto} onChange={(photo, pending) => setImage({photo, pending})}/>
      : initialPhoto ? <SavedPhoto photo={initialPhoto} onRemove={() => setImage({photo:'', pending:false})}/> : null)}
    {image.pending && <p role="status">Preparing image…</p>}
    {error && <p className="error" role="alert">{error}</p>}
    <div className="form-actions">
      <button className="button" disabled={image.pending || saving}>{action}</button>
      {extraActions?.(image.pending || saving)}
    </div>
  </form>
}
function ObservationForm({ entry, save }: {
  entry?: Observation
  save: (entry: Observation) => Promise<void>
}) {
  return <Form action={entry ? 'Save changes' : 'Save observation'} attachments initialPhoto={entry?.photo} save={(data, photo) => {
    const title = originalText(data, 'title')
    if (!title.trim()) throw new Error('Tell us what you noticed.')
    return save({
      id:entry?.id ?? crypto.randomUUID(), title, photo, date:readText(data, 'date') || dateKey(),
      question:originalText(data, 'question').trim() ? originalText(data, 'question') : '', place:readText(data, 'place'),
      senses:readText(data, 'senses'), surprise:readText(data, 'surprise'),
    })
  }}>
    <Field name="title" label="What did we notice?" placeholder="A tiny trail of ants crossed the wall." value={entry?.title} required/>
    <details className="observation-details" open={Boolean(entry)}>
      <summary>Add details <span>(optional)</span><ChevronRight size={17}/></summary>
      <div>
        <div className="field-row"><Field name="place" label="Where did we notice it?" placeholder="On the garden wall" value={entry?.place}/><Field name="date" label="Date" type="date" value={entry?.date ?? dateKey()}/></div>
        <Field name="senses" label="What did it look, sound, feel or behave like?" multiline value={entry?.senses}/>
        <Field name="surprise" label="What surprised us?" multiline value={entry?.surprise}/>
        <Field name="question" label="Did a question come up?" placeholder="Where were the ants going?" value={entry?.question}/>
      </div>
    </details>
  </Form>
}

function ExplorationForm({ entry, editing, save }: {
  entry?: Exploration
  editing?: boolean
  save: (original: Exploration | undefined, notes: string[], photo: string | undefined, resumeStep?: number) => Promise<void>
}) {
  const [original] = useState(entry)
  const [step, setStep] = useState(original?.resumeStep ?? 0)
  const [notes, setNotes] = useState(() => steps.map((_, index) => entry?.notes[index] ?? ''))
  const prompt = useRef<HTMLTextAreaElement>(null)
  const final = step === steps.length - 1

  useEffect(() => { prompt.current?.focus() }, [step])

  return <Form action={editing ? 'Save changes' : final ? 'Finish' : 'Save for later'} attachments initialPhoto={original?.photo}
    save={(_, photo, intent) => save(
      original, notes.map(note => note.trim()), photo, final && intent !== 'pause' ? undefined : step,
    )}
    extraActions={pending => !editing && final && <button className="secondary-button" value="pause" disabled={pending}>Save for later</button>}>
    {editing && <div className="field"><label htmlFor="exploration-step"><span>Jump to a prompt</span></label>
      <select id="exploration-step" value={step} onChange={event => setStep(Number(event.target.value))}>
        {steps.map((label, index) => <option key={label} value={index}>{label}</option>)}
      </select>
    </div>}
    <p className="eyebrow">Step {step + 1} of {steps.length}</p>
    <label className="field">
      <span>{steps[step]}</span>
      <textarea ref={prompt} rows={4} aria-describedby="exploration-hint" value={notes[step]} onChange={event => {
        const value = event.target.value
        setNotes(current => current.map((note, index) => index === step ? value : note))
      }}/>
    </label>
    <p className="step-hint" id="exploration-hint">{hints[step]}</p>
    <div className="form-actions">
      <button className="secondary-button" type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
      {!final && <>
        <button className="secondary-button" type="button" onClick={() => setStep(step + 1)}>Next</button>
        <button className="text-link" type="button" onClick={() => setStep(step + 1)}>Skip</button>
      </>}
    </div>
  </Form>
}

const encounterPack = verifiedToolkit ?? pilotPack
// Question engine on the C01 question screen: families see reviewed (released) knowledge only. The founder
// preview build (VITE_FOUNDER_PREVIEW=1) adds staged drafts, labelled as drafts; a family build never includes them.
const releasedConcepts = packConcepts(encounterPack)
// C01 toolkit categories (founder prototype) drawn from the reviewed resource pack; empty categories say so.
const toToolkit = (items: readonly Resource[]) => items.map(item => ({id:item.id, title:item.title, instruction:item.instruction}))
function inquiryToolkit(words: string, kind: InquirySource['kind']) {
  const composed = composeEncounter({words, kind, moments:[], skipped:[]}, encounterPack)
  const of = (...kinds: ResourceKind[]) => toToolkit(kinds.flatMap(k => composed.parentToolkit(k)))
  return { read:of('read'), observe:of('field','experiment'), express:of('creative','project'), art:of('look','listen'), watch:of('online') }
}
const wonderBegan = (context?: string) => context?.match(/^Began: (.+)$/m)?.[1]
const founderDrafts = import.meta.env.VITE_FOUNDER_PREVIEW === '1' ? founderDraftConcepts() : undefined
const loadFounderDrafts = founderDrafts ? () => Promise.resolve(founderDrafts) : undefined
const toolkitLabels:Record<ResourceKind,string> = {
  read:'Read', look:'Look', listen:'Listen', online:'Online',
  experiment:'Small experiments', creative:'Creative activities', project:'Optional projects', field:'Field observations', math:'Mathematics',
}

function ExperienceFeedback({note, onNote}: {note:string; onNote:(value:string)=>void}) {
  return <>
    <label className="field"><span>Short note (optional)</span>
      <textarea rows={2} maxLength={280} value={note} onChange={event => onNote(event.target.value)}/>
    </label>
    <div className="form-actions">
      {Object.entries(feedbackLabels).map(([status,label]) =>
        <button key={status} className="secondary-button" value={'feedback:' + status}>{label}</button>)}
      {note.trim() && <button className="text-link" value="feedback:note">Keep this note</button>}
    </div>
  </>
}

function ReviewedResourceKnowledge({resource,willing}:{resource:Resource;willing:boolean}) {
 const result=resourceKnowledge(resource,verifiedToolkit,willing)
 if(result.kind==='pause')return null
 if(result.kind!=='answer')return <p>{result.message}</p>
 return <>{result.claims ? result.claims.map(c=><section key={c.id}><p>{c.text}</p><details><summary>About this knowledge · {c.kind.replaceAll('-',' ')}</summary><p>Scope: {c.scope}</p><p>Basis: {c.basis}</p>{c.limitation && <p>Limitation: {c.limitation}</p>}{c.perspectives?.map(p=><div key={p.position}><p>{p.position} — {p.basis}</p><p>Source: {p.source}</p></div>)}<p>Source: {c.source}</p><p>Version: {c.version}</p>{c.supersedes && <p>Revises claim: {c.supersedes}</p>}</details></section>) : <><p>{result.text}</p><p className="step-hint">Source: {result.source} · Earlier reviewed resource; structured claim metadata not yet available.</p></>}</>
}

function SubjectKnowledge({ eveningSky, words, willing = true }: {eveningSky:boolean; words?:string; willing?:boolean; direct?:boolean}) {
  const [depth,setDepth] = useState<Depth | ''>('')
  const [choice,setChoice] = useState<'explain'|'pause'>('explain')
  const [observed,setObserved]=useState('')
  const [interpretation,setInterpretation]=useState('')
  const [parentChoice,setParentChoice] = useState<'preview'|'deeper'|'revisit'|undefined>()
  const decision = adaptiveDecision({parentReproductiveChoice:parentChoice,context:{text:words??'',safetyContext:[observed,interpretation].filter(Boolean).join(' '),ageBand:'6-9',readiness:'unknown',hazard:'unknown',intent:choice==='explain'?'explain':undefined},question:words??'',willing,encounter:{question:words??'',willingness:willing?'unknown':'no',observations:[{kind:'observed-action',text:observed},{kind:'parent-interpretation',text:interpretation}]},explorationChoice:choice==='pause'?'unsure':choice||undefined,evidence:[],verified:verifiedToolkit})
  if (!willing) return null
  if (decision.kind==='safety') return <p>{decision.message}</p>
  if (decision.kind==='reproductive-preview' || parentChoice==='revisit' && decision.kind==='pause') return <section>
    <p>{decision.message}</p>
    <button type="button" onClick={()=>setParentChoice('preview')}>Preview reviewed explanation</button>
    <button type="button" onClick={()=>setParentChoice('deeper')}>Preview deeper explanation</button>
    <button type="button" onClick={()=>setParentChoice('revisit')}>Revisit later</button>
    {decision.kind==='reproductive-preview' && (parentChoice==='preview'||parentChoice==='deeper') && (decision.knowledge?.kind==='answer' ? <><p>{decision.knowledge.text}</p><p>Source: {decision.knowledge.source}</p></> : <p>No released explanation is available yet. You can acknowledge the question and find out together.</p>)}
  </section>
  const result=decision.kind==='explain'?decision.knowledge:undefined
  const allowRecommendations=choice==='explain' && (decision.kind==='explain' || decision.kind==='gap')
  const depthOptions=allowRecommendations?releasedDepthOptions(words??'','6-9',verifiedToolkit,willing):[]
  return <div>
    <details><summary>Tell us a little more (optional)</summary>
      <label className="field"><span>What did your child say or do?</span><textarea value={observed} onChange={e=>setObserved(e.target.value)} rows={3}/></label>
      <label className="field"><span>What do you think might help? (optional)</span><textarea value={interpretation} onChange={e=>setInterpretation(e.target.value)} rows={2}/></label>
      <p className="step-hint">These notes are temporary and are not added to the journal.</p>
    </details>
    <button type="button" onClick={()=>setChoice(choice==='pause'?'explain':'pause')}>{choice==='pause'?'Return to this wonder':'Keep for later'}</button>
    {choice==='pause' && <p>Keep this wonder open. Nothing needs to be completed now.</p>}
    {choice==='explain' && <>
    {result?.kind === 'answer' ? <>{result.claims ? result.claims.map(c=><section key={c.id}><p>{c.text}</p><details><summary>About this knowledge · {c.kind.replaceAll('-',' ')}</summary><p>Scope: {c.scope}</p><p>Basis: {c.basis}</p>{c.limitation && <p>Limitation: {c.limitation}</p>}{c.perspectives?.map(p=><div key={p.position}><p>{p.position} — {p.basis}</p><p>Source: {p.source}</p></div>)}<p>Source: {c.source}</p><p>Version: {c.version}</p>{c.supersedes && <p>Revises claim: {c.supersedes}</p>}</details></section>) : <><p>{result.text}</p><p className="step-hint">Source: {result.source} · Earlier reviewed resource; structured claim metadata not yet available.</p></>}</> : <p>{eveningSky ? <>{eveningSkyKnowledge}{' '}
    <a href="https://spaceplace.nasa.gov/seasons/en/" rel="noreferrer" target="_blank">NASA Space Place (opens in a new tab)</a></>
    : 'There is no reviewed explanation for this encounter yet. You can share what you know or say you would like to find out together.'}</p>}
    {depthOptions.length>0 && <label className="field"><span>Explore another dimension (optional)</span><select value={depth} onChange={e=>setDepth(e.target.value as Depth | '')}><option value="">Stay with this explanation</option>{depths.filter(d=>depthOptions.some(o=>o.depth===d)).map(d=><option key={d} value={d}>{d}</option>)}</select></label>}
    {depth && depthOptions.filter(o=>o.depth===depth).map(o=><details key={o.resource.id}><summary>{o.resource.title}</summary><ReviewedResourceKnowledge resource={o.resource} willing={willing}/></details>)}
    </>}
    {allowRecommendations && <ContextualLibraryOffer key={words??''} question={words??''} willing={willing}/>}
    {allowRecommendations && <ContextualJoyOffer key={words??''} question={words??''}/>}
    {allowRecommendations && <ContextualExpressionOffer key={words??''} question={words??''} willing={willing} discoveryAllowed={allowRecommendations}/>}
    {allowRecommendations && 'resources' in decision && decision.resources && Object.keys(decision.resources).length>0 && <details>
      <summary>More ways to explore (optional)</summary>
      {Object.entries(decision.resources).map(([category,ids])=>{
        const labels:Record<string,string>={representation:'See it another way',practical:'Try together',storyAndHumour:'Stories and humour',expression:'Expression Studio',library:'Living Library',parentDepth:'Parent knowledge',vocabulary:'Words',connections:'Learning connections'}
        if(category==='expression') return null
        if(category==='library') return null // Library discovery uses the dedicated availability and rights selector.
        return <section key={category}><h4>{labels[category]}</h4>{ids.map(id=>{
          const resource=verifiedToolkit?.resources.find(r=>r.id===id)
          if(!resource) return null
          return <details key={id}><summary>{resource.title}</summary>
            {category==='representation'?<VerifiedVisual resourceId={id} conceptId={visualConcept(words??'','6-9',verifiedToolkit)??''} fallback={resource.instruction}/>:<p>{resource.instruction}</p>}
            {category==='vocabulary' && <><p className="step-hint">Words for your own conversation. Use them naturally when relevant; no need to teach or test them.</p>{resource.detail?.guidance?.vocabulary?.map(word=><p key={word.word}><strong>{word.word}</strong>: {word.meaning} {word.example}</p>)}</>}
            {category==='parentDepth' && !resource.detail?.claims && resource.detail?.knowledge && <p>{resource.detail.knowledge}</p>}
            {category==='connections' && resource.detail?.connections?.map(connection=><p key={connection}>{connection}</p>)}
            {resource.detail?.safety && <p className="step-hint">Safety: {resource.detail.safety}</p>}
            <p className="step-hint">Source: {resource.source}</p>
            {resource.href && <a href={resource.href} target="_blank" rel="noreferrer">Open resource (new tab)</a>}
          </details>
        })}</section>
      })}
    </details>}
  </div>
}

function ContextualLibraryOffer({question,willing}:{question:string;willing:boolean}){
 const [medium,setMedium]=useState<LibraryDetail['medium']|''>('')
 const [ready,setReady]=useState(false)
 const resources=ready?contextualLibraryOptions(question,verifiedToolkit,{band:'6-9',language:'en',willing,safe:ready,paused:false,sensitive:false,privateInner:false,requested:true,readinessConfirmed:ready,medium:medium||undefined,skipped:[],today:new Date().toISOString().slice(0,10)}):[]
 return <details><summary>Living Library (optional)</summary>
  <label className="field"><span>Filter by medium (optional)</span><select value={medium} onChange={e=>setMedium(e.target.value as typeof medium)}><option value="">Any medium</option>{libraryMedia.map(m=><option key={m} value={m}>{m.replaceAll('-',' ')}</option>)}</select></label>
  <label><input type="checkbox" checked={ready} onChange={e=>setReady(e.target.checked)}/> Show reviewed resources — this is a safe, suitable moment.</label>
  {ready && (resources.length?resources.map(resource=>{const library=resource.detail!.library!;return <details key={resource.id}><summary>{resource.title} · {library.medium.replaceAll('-',' ')}</summary><p>{library.creator}</p><p>Why this resource: {library.purpose}</p><p>Readiness: {library.readiness}</p><p>Introduce it: {library.introduction}</p><p>Access: {library.accessRoute} (checked {library.availabilityChecked})</p><p>Alternative: {library.accessibleAlternative}</p><p>Permitted use: {library.permittedUse}</p><p>Source: {resource.source}</p>{resource.href&&<a href={resource.href} target="_blank" rel="noreferrer">Open resource (new tab)</a>}</details>}):<p role="status">No reviewed resource matches these preferences right now.</p>)}
  {ready&&<button type="button" onClick={()=>setReady(false)}>Not now</button>}
 </details>
}
function ContextualJoyOffer({question}:{question:string}) {
  const [mode,setMode]=useState<JoyMode|''>('')
  const [confirmed,setConfirmed]=useState(false)
  const context={inquiry:{text:question,ageBand:'6-9',readiness:'concrete',hazard:'none-reported'},language:'en',paused:false,declined:false,distressed:false,sensitive:false,privateInner:false,directAnswer:false,} as const
  const options=confirmed?contextualJoyOptions(question,verifiedToolkit,context):[]
  const joy=confirmed&&mode?contextualJoy(question,verifiedToolkit,{...context,requestedMode:mode}):null
  return <details><summary>Stories and playful ideas (optional)</summary>
    <label><input type="checkbox" checked={confirmed} onChange={e=>{setConfirmed(e.target.checked);setMode('')}}/> My child is interested, can follow a concrete example, and this is a safe, non-sensitive moment without distress.</label>
    {confirmed && options.map(o=><button type="button" key={o.id} aria-pressed={mode===o.mode} onClick={()=>setMode(o.mode)}>{o.title} · {o.mode}</button>)}
    {confirmed && mode && (joy?<section><h4>{joy.title}</h4><p>{joy.instruction}</p><p>{joy.detail?.joy?.factualNote}</p><p>{joy.detail?.joy?.accessibleAlternative}</p><p className="step-hint">Source: {joy.source}</p><button type="button" onClick={()=>{setConfirmed(false);setMode('')}}>Not now</button></section>:<p>No reviewed playful resource is available for this moment.</p>)}
    {confirmed && !options.length && <p>No reviewed playful resource is available for this moment.</p>}
  </details>
}

function ContextualExpressionOffer({question,willing,discoveryAllowed}:{question:string;willing:boolean;discoveryAllowed:boolean}) {
  const [ready,setReady]=useState(false)
  const [selected,setSelected]=useState('')
  const options=contextualExpressionOptions(question,verifiedToolkit,verifiedExpressions,{willing,safe:discoveryAllowed,paused:false})
  const option=options.find(o=>o.id===selected)
  const [skipped,setSkipped]=useState<string[]>([])
  const spark=ready?contextualExpression(question,verifiedToolkit,option?verifiedExpressions.filter(s=>s.id===option.id):verifiedExpressions,{mode:'discover',availableMaterials:option?.materials??[],chosen:option?.form},{willing,safe:ready,paused:false},skipped):null
  return <details><summary>Expression Studio (optional)</summary>
    {options.length>0?<div>{options.map(o=><button key={o.id} type="button" aria-pressed={selected===o.id} onClick={()=>{setSelected(o.id);setReady(false);setSkipped([])}}>{o.label}{o.materials.length?` · ${o.materials.join(", ")}`:""}</button>)}</div>:<p>No reviewed creative possibilities are available for this question yet.</p>}
    <label><input type="checkbox" checked={ready} onChange={e=>setReady(e.target.checked)}/> Show a creative invitation — my child is interested, required materials are available, they are not already creating, and this is a safe moment.</label>
    {ready && (spark?<><p>{spark.prompt}</p><p className="step-hint">{spark.reason}</p><button type="button" onClick={()=>{setSkipped(ids=>[...ids,spark.id]);setSelected('');setReady(false)}}>Another invitation</button><button type="button" onClick={()=>setReady(false)}>Not now</button></>:<p>No reviewed no-material invitation is available for this question.</p>)}
  </details>
}

function InquiryGuide({ source, words, sourceContext, entry, parent, save }: {
  source: InquirySource
  words: string
  sourceContext?: string
  entry?: Inquiry
  parent?: Inquiry['parent']
  save: (inquiry: Inquiry, original?: Inquiry, branch?: {words:string; resourceId?:string}) => Promise<void>
}) {
  const selectedChild = useLocalChild()
  const draftMemory = useRef(new Map<string,string>())
  const draftStorage = selectedChild ? {
    getItem: (key:string) => draftMemory.current.get(key),
    setItem: (key:string,value:string) => draftMemory.current.set(key,value),
    removeItem: (key:string) => draftMemory.current.delete(key),
  } : sessionStorage
  const [original] = useState(entry)
  const draftKey = 'learning-compass.encounter.v1.' + source.kind + '.' + source.id
  const previousDraftKey = source.kind === 'question' ? 'learning-compass.draft.v1.' + source.id : undefined
  const [draft] = useState(() => {
    try {
      const value = JSON.parse(draftStorage.getItem(draftKey) ?? 'null')
      return value && value.baseline === JSON.stringify(entry ?? null) && typeof value.response === 'string'
        && Array.isArray(value.moments) && Array.isArray(value.skipped) ? value : null
    } catch { return null }
  })
  const [id] = useState(() => entry?.id ?? draft?.id ?? crypto.randomUUID())
  const [wonderNotes, setWonderNotes] = useState<Record<string,string>>(draft?.wonderNotes ?? {})
  type Trail = {id:string; scroll:number}[]
  const [trail,setTrail] = useState<Trail>(Array.isArray(draft?.trail) ? draft.trail : [])
  const branchReturnScroll = useRef<number | undefined>(draft?.branchReturnScroll)
  const [returnTo,setReturnTo] = useState<{id:string;scroll:number}>()
  const experienceHeading = useRef<HTMLHeadingElement>(null)
  const [previousDraft] = useState(() => {
    try { return previousDraftKey ? draftStorage.getItem(previousDraftKey) ?? '' : '' }
    catch { return '' }
  })
  const [moments, setMoments] = useState<InquiryMoment[]>(draft?.moments ?? entry?.moments ?? [])
  const [skipped, setSkipped] = useState<string[]>(draft?.skipped ?? entry?.skipped ?? [])
  const [override, setOverride] = useState<Routine | undefined>(draft?.override ?? entry?.override)
  const context = { words, sourceContext, kind:source.kind }
  const [projectRequested,setProjectRequested] = useState(Boolean(draft?.projectRequested))
  const composed = composeEncounter({...context,moments,override,skipped,projectRequested},encounterPack)
  const availableTools = resourceKinds.filter(kind => kind !== 'project').flatMap(composed.toolkit)
  const [savedInvitation, setInvitation] = useState<Inquiry['invitation']>(() => draft ? draft.invitation
    : entry ? entry.invitation : composed.invitation)
  const focalResource = availableTools.find(r => savedInvitation?.id === 'toolkit:' + r.id)
  const invitation = composed.blocked || (savedInvitation?.id.startsWith('toolkit:') && !focalResource)
    ? composed.invitation : savedInvitation
  const [trying, setTrying] = useState(Boolean(draft?.trying ?? previousDraft) && !composed.blocked)
  const [expressionMedium,setExpressionMedium]=useState<ExpressionKey|''>('')
  const [expressionMaterials,setExpressionMaterials]=useState('')
  const [responseText, setResponseText] = useState<string>(draft?.response ?? previousDraft)
  const reviewedQuestions=reviewedContextualQuestions(words,responseText,composed.matches,encounterPack)
  const latestGuidance=composeEncounter({...context,moments,thinkTogether:{response:responseText}},encounterPack)
  const inquiryQuestions=composed.blocked||latestGuidance.blocked?[]:import.meta.env.MODE === 'contextual-test' && !verifiedToolkit ? contextualQuestions(words,responseText) : reviewedQuestions
  const [evidenceKind,setEvidenceKind] = useState<EvidenceKind>('unclear')
  const compass = understandingCompass([{words:responseText,kind:evidenceKind,support:'unknown'}],!composed.blocked)
  const [refinedQuestion,setRefinedQuestion] = useState<string>(
    typeof draft?.refinedQuestion === 'string' ? draft.refinedQuestion : '')
  const [questionOpen,setQuestionOpen] = useState(Boolean(refinedQuestion))
  const [resourceNotes, setResourceNotes] = useState<Record<string,string>>(draft?.resourceNotes ?? {})
  const [familyTitle, setFamilyTitle] = useState<string>(draft?.familyTitle ?? '')
  const [familyId,setFamilyId] = useState<string>(() => draft?.familyId ?? 'family:' + crypto.randomUUID())
  const [draftError, setDraftError] = useState(false)
  const [details, setDetails] = useState(Boolean(draft?.preview))
  const [section, setSection] = useState<string>(draft?.preview?.kind ?? '')
  const [resourceIndex, setResourceIndex] = useState<number | null>(() => {
    const kind = resourceKinds.find(item => item === draft?.preview?.kind)
    if (!kind) return null
    const index = composed.parentToolkit(kind).findIndex(item => item.id === draft.preview.id)
    return index >= 0 ? index : null
  })
  const choosing = details && section === 'approach'
  const thinking = details && section === 'think'
  const thinkRef = useRef<HTMLButtonElement>(null)
  const move = Object.entries(facilitationQuestions).find(([id]) => invitation?.id === 'think-' + id)?.[1]
  const savedChildQuestion = [...moments].reverse().find(moment => moment.refinedQuestion)?.refinedQuestion
  const canTry = Boolean(invitation) && !composed.blocked
  const [readyResource,setReadyResource] = useState('')
  const categoryRef = useRef<HTMLButtonElement>(null)
  const detailRef = useRef<HTMLHeadingElement>(null)
  const resourceKind = resourceKinds.find(kind => kind === section)
  const resources = resourceKind ? composed.parentToolkit(resourceKind) : []
  const resource = resourceIndex === null ? undefined : resources[resourceIndex]
  const allResources = resourceKinds.flatMap(composed.parentToolkit)
  const reportedResource = [...moments].reverse().find(moment => moment.resourceFeedback)?.resourceFeedback?.resourceId
  const explainedResource = allResources.find(item => item.id === reportedResource)
  const [requestedExplanation,setRequestedExplanation] = useState<string | undefined>(draft?.requestedExplanation)
  const explanation = allResources.find(item => item.id === requestedExplanation) ?? explainedResource
  const active = trail.length ? allResources.find(item => item.id === trail.at(-1)?.id) : undefined
  const selectedResource = active ?? resource ?? (section === 'new-wonder' || section === 'family-resource' ? undefined : focalResource)
  const wonderKey = selectedResource?.id ?? 'encounter'
  const currentWonder = wonderNotes[wonderKey] ?? ''
  const restoreTrail = useRef(Boolean(draft?.trail?.length))
  useLayoutEffect(() => {
    if (!active) return
    if (returnTo) {
      const button = [...document.querySelectorAll<HTMLButtonElement>('button[data-experience]')]
        .find(item => item.dataset.experience === returnTo.id)
      const target = button ?? experienceHeading.current
      target?.focus({preventScroll:true})
      window.scrollTo(0,returnTo.scroll)
    } else if (restoreTrail.current) {
      restoreTrail.current = false
      const scroll = branchReturnScroll.current
      const target = scroll === undefined ? experienceHeading.current : document.getElementById('experience-wonder-action')
      target?.focus({preventScroll:true})
      if (scroll !== undefined) window.scrollTo(0,scroll)
    } else experienceHeading.current?.focus()
  },[active?.id,returnTo])
  function restoreExperience(previous: Trail) {
    if (previous.length) {
      setReturnTo(previous.length < trail.length ? trail.at(-1) : undefined)
    } else {
      const scroll = trail[0]?.scroll ?? 0
      setReturnTo(undefined)
      requestAnimationFrame(() => {
        (detailRef.current ?? document.getElementById('experience-browser'))?.focus({preventScroll:true})
        window.scrollTo(0,scroll)
      })
    }
    setTrail(previous)
  }
  useEffect(() => {
    const hash = location.hash
    function followHistory(event:PopStateEvent) {
      const experience = event.state?.compassExperience
      if (location.hash === hash && experience?.inquiryId === id) restoreExperience(experience.trail)
    }
    window.addEventListener('popstate',followHistory)
    return () => window.removeEventListener('popstate',followHistory)
  },[id,trail])
  function openExperience(resource:Resource) {
    setReturnTo(undefined)
    const scroll = window.scrollY
    const from = trail.length || !selectedResource ? trail : [{id:selectedResource.id,scroll}]
    const next = [...from,{id:resource.id,scroll}]
    const historyEntry = history.state?.compassExperience
    history.replaceState({...history.state,compassExperience:{inquiryId:id,trail:from,
      nested:historyEntry?.inquiryId === id && historyEntry.nested}},'')
    history.pushState({compassExperience:{inquiryId:id,trail:next,nested:true}},'')
    setTrail(next)
  }
  function backExperience() {
    const experience = history.state?.compassExperience
    if (experience?.inquiryId === id && experience.nested && JSON.stringify(experience.trail) === JSON.stringify(trail)) {
      history.back()
    } else restoreExperience(trail.slice(0,-1))
  }
  const reportId = active?.id ?? (section === 'family-resource' ? familyId : selectedResource?.id)
  function updateResourceNote(value:string) {
    if (reportId) setResourceNotes(current => ({...current,[reportId]:value}))
  }
  useEffect(() => {
    if (!active && details && resourceIndex !== null) detailRef.current?.focus()
  }, [details,resourceIndex,section])
  function chooseSection(next: string) {
    setSection(section === next && details ? '' : next)
    setDetails(true)
    setResourceIndex(null)
    setReadyResource('')
    setProjectRequested(false)
  }
  useEffect(() => {
    if (composed.blocked || reproductiveInquiry([responseText,refinedQuestion,...Object.values(resourceNotes),...Object.values(wonderNotes)].join(' ')) || bodySafetyInquiry([responseText,refinedQuestion,...Object.values(resourceNotes),...Object.values(wonderNotes)].join(' '))) { try { draftStorage.removeItem(draftKey) } catch { /* no new draft */ } return }
    if (!resource && !trail.length && !Object.values(wonderNotes).some(Boolean) && !Object.values(resourceNotes).some(Boolean) && !familyTitle && !trying && !draft && !moments.length && !skipped.length && !responseText && !refinedQuestion && !override
        && !['express','teach'].includes(invitation?.id ?? '') && !/^(?:toolkit:|think-)/.test(invitation?.id ?? '')) return
    try { draftStorage.setItem(draftKey, JSON.stringify({baseline:JSON.stringify(entry ?? null), moments,
      preview:resource && {id:resource.id,kind:resource.kind}, id, skipped, override, invitation, response:responseText, refinedQuestion, trying, resourceNotes, wonderNotes, trail, familyTitle, familyId, requestedExplanation, projectRequested})) }
    catch { setDraftError(true) }
  }, [draftKey, entry, draft, resource?.id, moments, skipped, override, invitation, responseText, refinedQuestion, trying, resourceNotes, wonderNotes, trail, familyTitle, familyId, requestedExplanation, projectRequested, id])
  const [formVersion, setFormVersion] = useState(0)
  const responseRef = useRef<HTMLTextAreaElement>(null)
  const promptRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (!active && (trying || thinking)) responseRef.current?.focus()
    else if (formVersion) promptRef.current?.focus()
  }, [trying, thinking, formVersion, active])

  async function handle(_data: FormData, photo?: string, intent?: string) {
    const sensitive = [words,sourceContext,responseText,refinedQuestion,...Object.values(resourceNotes),...Object.values(wonderNotes)].filter(Boolean).join(' ')
    if (reproductiveInquiry(sensitive) || bodySafetyInquiry(sensitive)) throw new Error('For privacy, use Explore without saving in Wonder. This moment has not been saved.')
    const response = responseText
    const childQuestion = refinedQuestion.trim() ? refinedQuestion : undefined
    const noteInvitation:Invitation = {id:'resource-note',routine:'noticing',prompt:'What happened together',reason:'Optional parent report.'}
    const feedbackAction = reportId && intent?.startsWith('feedback:')
    const following = intent === 'follow-wonder'
    const moment: InquiryMoment | undefined = !following && !feedbackAction && !composed.blocked && (response.trim() || childQuestion || photo)
      ? { invitation:invitation ?? noteInvitation, response, photo, refinedQuestion:childQuestion, recordedAt:new Date().toISOString() } : undefined
    const status = feedbackAction ? intent?.slice('feedback:'.length) : undefined
    const feedbackStatus = status && Object.hasOwn(feedbackLabels,status) ? status as FeedbackStatus : undefined
    const writeFeedback = (resourceId:string, status?:FeedbackStatus):InquiryMoment => ({
      invitation:invitation ?? noteInvitation,
      response:resourceNotes[resourceId] ?? '',recordedAt:new Date().toISOString(),
      resourceFeedback:{resourceId,status,familyTitle:resourceId === familyId ? familyTitle || undefined : undefined},
    })
    const pendingFeedback = feedbackAction && reportId ? [writeFeedback(reportId,feedbackStatus)]
      : []
    const nextMoments = [...moments,...(moment ? [moment] : []),...pendingFeedback]
    if (intent === 'stop' && !original && !nextMoments.length && !Object.values(resourceNotes).some(Boolean) && !Object.values(wonderNotes).some(Boolean)) {
      try { draftStorage.removeItem(draftKey) } catch { /* journal remains available */ }
      location.hash = 'library/' + source.id
      return
    }
    const approach = routineIds.find(routine => intent === 'approach-' + routine)
    const nextOverride = intent === 'suggest' || moment ? approach : approach ?? override
    const thinkAction = intent === 'think' || intent === 'think-refine'
    const shouldSkip = intent === 'skip' || (thinkAction && invitation?.id.startsWith('think-'))
    const nextSkipped = shouldSkip && invitation && !moment ? [...skipped,invitation.id] : skipped
    const requestedResourceId = intent?.startsWith('tool-') ? intent.slice(5) : undefined
    const suggestion = (options:Partial<Parameters<typeof composeEncounter>[0]> = {}) => composeEncounter({
      ...context,moments:nextMoments,override:nextOverride,skipped:nextSkipped,...options,
    },encounterPack,verifiedExpressions).invitation
    const nextInvitation = intent === 'stop' ? null
      : intent === 'express' ? (latestGuidance.blocked ? null : suggestion({intent,thinkTogether:undefined}))
      : intent === 'express-discover' ? (latestGuidance.blocked ? null : suggestion({intent:'express',expressionRequest:{mode:'discover',chosen:expressionMedium||undefined,contextTags:[...composed.matches.map(m=>m.offering.conceptId),...(words.trim()?['inquiry-present']:[])],availableMaterials:expressionMaterials.split(',').map(m=>m.trim().toLowerCase()).filter(Boolean)}}))
      : intent === 'explain' ? suggestion({intent,thinkTogether:{response}})
      : feedbackAction && reportId ? suggestion({feedback:{status:feedbackStatus,response:resourceNotes[reportId] ?? '',current:invitation}})
      : thinkAction ? suggestion({thinkTogether:{response,refine:intent === 'think-refine'}})
      : requestedResourceId ? suggestion({requestedResourceId,readyToTry:readyResource === requestedResourceId})
      : moment || approach || intent === 'skip' || intent === 'suggest' || intent === 'resume' ? suggestion()
        : invitation
    if (!intent || intent === 'stop' || following) {
      if (following && (composed.blocked || !currentWonder.trim())) throw new Error('Add the new wonder in your child’s words.')
      const item: Inquiry = { id, source, words, parent, date:original?.date ?? dateKey(), moments:nextMoments,
        skipped:nextSkipped, override:nextOverride, invitation:nextInvitation }
      const branchScroll = following ? window.scrollY : undefined
      await save(item, original, following ? {words:currentWonder,resourceId:selectedResource?.id} : undefined)
      try {
        const remainingWonders = {...wonderNotes}
        if (following) delete remainingWonders[wonderKey]
        if ((following && selectedResource) || (intent !== 'stop' && (trail.length || resource)) || Object.values(resourceNotes).some(Boolean) || Object.values(remainingWonders).some(Boolean)
          || (following && (responseText || refinedQuestion))) {
          draftStorage.setItem(draftKey,JSON.stringify({baseline:JSON.stringify(item),id,moments:nextMoments,
            skipped:nextSkipped,override:nextOverride,invitation:nextInvitation,response:following ? responseText : '',
            refinedQuestion:following ? refinedQuestion : '',resourceNotes,wonderNotes:remainingWonders,branchReturnScroll:branchScroll,preview:intent !== 'stop' && resource && {id:resource.id,kind:resource.kind},trail:intent === 'stop' ? [] : following && !trail.length && selectedResource ? [{id:selectedResource.id,scroll:window.scrollY}] : trail,familyTitle,familyId,projectRequested,requestedExplanation}))
        } else draftStorage.removeItem(draftKey)
        if (previousDraftKey && nextMoments.some(item => item.response === previousDraft)) {
          draftStorage.removeItem(previousDraftKey)
          draftStorage.removeItem('learning-compass.draft.context.v1.' + source.id)
        }
      } catch { /* saved journal takes precedence */ }
      return
    }
    if (intent === 'continue' && !moment) throw new Error('You can skip this invitation, or add words or a photo to guide the next suggestion.')
    if (feedbackAction && reportId) setResourceNotes(current => {
      const next = {...current}
      delete next[reportId]
      return next
    })
    if (feedbackAction && reportId === familyId) {
      setFamilyId('family:' + crypto.randomUUID())
      setFamilyTitle('')
    }
    if (intent === 'explain') setRequestedExplanation(selectedResource?.id)
    if (requestedResourceId || intent === 'explain' || (feedbackAction && (!active || !nextInvitation || nextInvitation.id === 'teach' || nextInvitation.id === 'safety'))) setTrail([])
    setMoments(nextMoments)
    setSkipped(nextSkipped)
    setOverride(nextOverride)
    setInvitation(nextInvitation)
    setTrying(false)
    if (!feedbackAction) {
      setResponseText('')
      setRefinedQuestion('')
      setQuestionOpen(false)
    }
    setSection('')
    setDetails(false)
    setResourceIndex(null)
    setReadyResource('')
    setProjectRequested(false)
    setFormVersion(version => version + 1)
  }

  const wonderForm = <><label className="field"><span>Their new wonder, in their own words</span>
    <textarea rows={3} maxLength={500} value={currentWonder}
      onChange={event => setWonderNotes(current => ({...current,[wonderKey]:event.target.value}))}/>
  </label><button className="secondary-button" value="follow-wonder" disabled={!currentWonder.trim()}>Start linked inquiry</button></>

  const renderExperience = (item:Resource) => <ExperienceShell key={item.id} resource={item}
    alternatives={allResources.filter(candidate => candidate.id !== item.id && !trail.some(step => step.id === candidate.id))}
    restoring={returnTo?.id} onOpen={nextId => {
      const next = allResources.find(candidate => candidate.id === nextId)
      if (next) openExperience(next)
    }}
    collections={<details open={returnTo && !item.detail?.nextIds?.includes(returnTo.id) && !allResources.find(candidate => candidate.id === returnTo.id)?.detail?.livingBook ? true : undefined}><summary>Living Library</summary>
      {resourceKinds.map(kind => {
        const alternatives = composed.parentToolkit(kind).filter(candidate => candidate.id !== item.id && !trail.some(step => step.id === candidate.id))
        return alternatives.length ? <details key={kind} open={alternatives.some(candidate => candidate.id === returnTo?.id) || undefined}><summary>{toolkitLabels[kind]}</summary><ul>{alternatives.map(candidate =>
          <li key={candidate.id}><button type="button" className="text-link" data-experience={candidate.id}
            onClick={() => openExperience(candidate)}>{candidate.title}</button></li>)}</ul></details> : null
      })}
    </details>}
    feedback={<ExperienceFeedback note={resourceNotes[item.id] ?? ''} onNote={updateResourceNote}/>}
    wonder={wonderForm} knowledge={(item.detail?.knowledge || item.detail?.claims) ? <ReviewedResourceKnowledge resource={item} willing={!composed.blocked}/> : <SubjectKnowledge direct eveningSky={composed.eveningSky} words={words} willing={!composed.blocked}/>}
    contextPrompt={active && reportedResource === item.id && invitation?.id.startsWith('think-') ? invitation.prompt : undefined}
    guide={<>{latestGuidance.invitation?.id==='safety' && <div role="alert"><p>{latestGuidance.invitation.prompt}</p><p>You can keep the question without trying the proposed activity. Ask a parent to help find a trustworthy explanation or a safe model instead.</p></div>}{inquiryQuestions.length>0 && <section aria-label="Contextual inquiry questions"><p>Choose one if it feels natural.</p><ul>{inquiryQuestions.map(q=><li key={q.prompt}>{q.prompt}</li>)}</ul></section>}<button type="button" className="text-link" onClick={() => {
      setTrail([]); chooseSection('think')
    }}>Think together about what happened</button>
    <button className="text-link" value="explain">Share an explanation</button></>}>
    {item.kind !== 'project' && <><label><input type="checkbox" checked={readyResource === item.id}
      onChange={event => setReadyResource(event.target.checked ? item.id : '')}/>
      {' '}We have what we need and want to try this together</label>
    <div className="form-actions"><button className="secondary-button" value={'tool-' + item.id}
      disabled={readyResource !== item.id}>Use as our invitation</button></div></>}
  </ExperienceShell>

  return <Form key={formVersion} action="Save this moment" attachments={trying} save={handle} extraActions={pending => <>
    {!active && canTry && !trying && <button className="secondary-button" type="button" onClick={() => setTrying(true)}>Try this</button>}
    {!active && invitation && trying && !thinking && <button className="secondary-button" value="continue" disabled={pending}>Suggest what’s next</button>}
    {!active && !composed.blocked && invitation && <button className="secondary-button" type="button" aria-expanded={choosing}
      onClick={() => chooseSection('approach')}>Another approach</button>}
    {!active && !invitation && !composed.blocked && <button className="secondary-button" value="resume" disabled={pending}>Pick up this inquiry</button>}
    {!active && canTry && <button className="text-link" value="skip" disabled={pending}>Skip invitation</button>}
    <button className="text-link" value="stop" disabled={pending}>Just observe</button>
  </>}>
    {draftError && <p role="status">Draft storage is unavailable. Copy any draft you want to keep before leaving.</p>}
    {parent && <a className="text-link" href={'#explore/moment/' + parent.inquiryId}>Return to previous inquiry</a>}
    {active && !composed.blocked ? <>
      <button type="button" className="text-link" onClick={backExperience}>Back to previous experience</button>
      <h2 ref={experienceHeading} tabIndex={-1}>{active.title}</h2>
      {renderExperience(active)}
    </> : <>
    <p className="eyebrow">Optional inquiry guidance</p>
    <h2 ref={promptRef} tabIndex={-1}>{focalResource?.title ?? invitation?.prompt ?? 'A good place to pause.'}</h2>
    {invitation?.id === 'reproductive-preview' && <SubjectKnowledge key={words} eveningSky={false} words={words}/>}
    {invitation?.id === 'teach' && (explanation && (explanation.detail?.knowledge || explanation.detail?.claims) ? <ReviewedResourceKnowledge resource={explanation} willing={!composed.blocked}/> : <SubjectKnowledge direct eveningSky={composed.eveningSky} words={words} willing={!composed.blocked}/>)}
    {previousDraft && composed.blocked && <p role="status">A previous draft remains in this browser.</p>}
    {focalResource && !composed.blocked && !resource && (!details || !section) && renderExperience(focalResource)}
    {invitation && !focalResource && <p className="step-hint">{invitation.reason}</p>}
    {trying && !thinking && <label className="field"><span>Your child’s words or what happened (optional)</span><textarea ref={responseRef} name="response" rows={3} value={responseText} onChange={event => setResponseText(event.target.value)}/></label>}
    {trying && <p className="step-hint">You can add a photo or drawing, save and return later, or stay with what you noticed.</p>}

    {!composed.blocked && <div className="collection inquiry-toolkit">
      <button id="experience-browser" type="button" className="text-link" aria-expanded={details} aria-controls="inquiry-depth"
        onClick={() => {setDetails(!details);setResourceIndex(null)}}>Explore further</button>
      <div id="inquiry-depth" hidden={!details}>
        <div className="form-actions toolkit-options">
          {([['parent','Next steps'],['knowledge','Subject knowledge'],['expression','Express'],['think','Inquiry questions'],['family-resource','Our own activity'],['new-wonder','Follow a new wonder']] as const).map(([id,label]) =>
            <button key={id} ref={id === 'think' ? thinkRef : section === id ? categoryRef : undefined} className="text-link" type="button" aria-expanded={details && section === id}
              aria-controls="inquiry-toolkit-selection"
              onClick={() => chooseSection(id)}>{label}</button>)}
        </div>
        <div className="parent-resource-categories">
          {resourceKinds.map(kind => {
            const choices = latestGuidance.blocked ? [] : composed.parentToolkit(kind)
            return <details key={kind}>
              <summary>{toolkitLabels[kind]}</summary>
              {choices.length ? <ul>{choices.map((item,index) =>
                <li key={item.id}><button type="button" className="text-link"
                  onClick={() => {setSection(kind);setResourceIndex(index);setReadyResource('');setProjectRequested(kind === 'project')}}>{item.title}</button></li>
              )}</ul> : <p>No reviewed resource is available for this inquiry yet.</p>}
            </details>
          })}
        </div>
        <div id="inquiry-toolkit-selection">
    {section === 'approach' && <fieldset className="approach-picker">
      <legend>Choose an approach</legend>
      <div className="form-actions">
        {routineIds.filter(routine => routine !== invitation?.routine).map(routine => <button key={routine} className="secondary-button" value={'approach-' + routine} >{routines[routine].prompts[0]}</button>)}
        {override && <button className="text-link" value="suggest">Use the suggestion</button>}
      </div>
    </fieldset>}

        {section === 'parent' && <>
          <p>{composed.parentNextStep}</p>
        </>}
        {section === 'knowledge' && invitation?.id !== 'teach' && <SubjectKnowledge eveningSky={composed.eveningSky} words={words} willing={!composed.blocked}/>}
        {thinking && <section aria-label="Inquiry questions">
          {savedChildQuestion && <p><strong>Their last question</strong>{' '}{savedChildQuestion}</p>}
          <p>Use this if your child wants to keep thinking together. Give them time to answer or pass. If they ask for an explanation, you can share it straight away.</p>
          <label className="field"><span>Your child’s words or what happened (optional)</span>
            <textarea ref={responseRef} name="response" rows={3} value={responseText}
              onChange={event => setResponseText(event.target.value)}/>
          </label>
          {latestGuidance.invitation?.id==='safety' && <div role="alert"><p>{latestGuidance.invitation.prompt}</p><p>You can keep the question without trying the proposed activity. Ask a parent to help find a trustworthy explanation or a safe model instead.</p></div>}
          {inquiryQuestions.length>0 && <section aria-label="Contextual inquiry questions">
            <h3>Gently deepen the wonder</h3>
            <p>Choose one question if it feels natural. There is no need to ask them all.</p>
            <ul>{inquiryQuestions.map(q=><li key={q.prompt}><strong>{q.purpose}</strong> — {q.prompt}</li>)}</ul>
          </section>}
          <details><summary>Understanding Compass (optional)</summary>
            <p>Notice the thinking expressed, without judging the child.</p>
            <label className="field"><span>What did these words express? (optional)</span><select value={evidenceKind} onChange={e=>setEvidenceKind(e.target.value as EvidenceKind)}><option value="unclear">Not sure</option><option value="question">A question</option><option value="hypothesis">A possible explanation or guess</option><option value="observation">An observation</option><option value="explanation">An explanation</option></select></label>
            {compass.kind!=='pause' && <p role="status">{compass.message}</p>}
            <p className="step-hint">This reflection is not saved as a score or assessment.</p>
          </details>
          <button type="button" className="text-link" aria-expanded={questionOpen} aria-controls="child-question"
            onClick={() => setQuestionOpen(!questionOpen)}>Record their new question</button>
          <div id="child-question" hidden={!questionOpen}>
            <label className="field"><span>Their new question, in their own words (optional)</span>
              <textarea value={refinedQuestion} rows={2} onChange={event => setRefinedQuestion(event.target.value)}/>
            </label>
          </div>
          <div className="form-actions">
            <button className="secondary-button" value="think">Find one way to respond</button>
            <button className="text-link" value="think-refine">Invite their own question</button>
            <button className="text-link" value="explain">Share an explanation</button>
            <button className="text-link" type="button" onClick={() => {
              setSection('')
              thinkRef.current?.focus()
            }}>Close inquiry questions</button>
          </div>
        </section>}
        {section === 'expression' && <section aria-label="Expression Studio">
          <p>Choose a medium your child enjoys, or discover something different. Expression is optional.</p>
          <label className="field"><span>Preferred expression medium</span><select value={expressionMedium} onChange={e=>setExpressionMedium(e.target.value as ExpressionKey|'')}><option value="">Discover a medium</option>{expressionRegistry.map(f=><option key={f.key} value={f.key}>{f.label}</option>)}</select></label>
          <label className="field"><span>Available materials (comma separated, optional)</span><input value={expressionMaterials} onChange={e=>setExpressionMaterials(e.target.value)}/></label>
          <button className="secondary-button" value="express-discover" disabled={latestGuidance.blocked}>Find an expression invitation</button>
          <button className="secondary-button" value="express" disabled={latestGuidance.blocked}>Try an expression invitation</button>
          <button type="button" className="text-link" onClick={()=>chooseSection('family-resource')}>Record our own creative idea</button>
        </section>}
        {section === 'family-resource' && <section aria-label="Our own activity">
          <p>Keep a private note about a resource or activity your family chose.</p>
          <label className="field"><span>Activity or resource title (optional)</span>
            <input maxLength={120} value={familyTitle} onChange={event => setFamilyTitle(event.target.value)}/>
          </label>
          <ExperienceFeedback note={resourceNotes[familyId] ?? ''} onNote={updateResourceNote}/>
        </section>}
        {section === 'new-wonder' && wonderForm}
        {resourceKind && !latestGuidance.blocked && <section aria-label={toolkitLabels[resourceKind]}>
          {resourceIndex === null ? <button className="secondary-button" type="button"
            onClick={() => {setProjectRequested(resourceKind === 'project');setResourceIndex(0)}}>
            {resourceKind === 'project' && !composed.sustainedInterest ? 'Ask for a project idea' : 'Show a reviewed resource'}
          </button> : <>
            <h3 ref={detailRef} tabIndex={-1}>{resource?.title ?? 'No reviewed resource is available for this moment yet.'}</h3>
            {resource && <>
              {renderExperience(resource)}
            </>}
            <div className="form-actions">
              {resourceIndex + 1 < resources.length && <button className="text-link" type="button"
                onClick={() => {setResourceIndex(resourceIndex + 1);setReadyResource('')}}>Another resource</button>}
              <button className="text-link" type="button" onClick={() => {
                setResourceIndex(null);setReadyResource('');categoryRef.current?.focus()
              }}>Back to toolkit</button>
            </div>
          </>}
        </section>}
        </div>
      </div>
    </div>}
    </>}
  </Form>
}

function UnderstandingTimeline({entries,onSave,onDelete}:{entries:UnderstandingEntry[];onDelete:(id:string)=>Promise<void>;onSave:(entry:Omit<UnderstandingEntry,'id'|'questionId'|'date'>)=>Promise<void>}) {
 const [words,setWords]=useState('')
 const [kind,setKind]=useState<UnderstandingEntry['kind']>('unclear')
 const [voice,setVoice]=useState<UnderstandingEntry['voice']>('child')
 const [context,setContext]=useState('')
 const [revises,setRevises]=useState('')
 const [busy,setBusy]=useState(false)
 const [deleteId,setDeleteId]=useState('')
 const [error,setError]=useState('')
 return <details><summary>Living understanding · optional</summary>
 <p>Keep a moment of thinking only if you wish. No assessment or completion is required.</p>
 {entries.length>0&&<ol>{entries.map(e=><li key={e.id}><p><strong>{e.kind} · {e.voice}</strong> · {readable(e.date)}</p><p>{e.words}</p>{e.context&&<p>{e.context}</p>}{e.revises&&<p>Revisits: {entries.find(p=>p.id===e.revises)?.words}</p>}{deleteId===e.id?<div><p>Delete this recorded moment? Later entries will remain, but links to this moment will be removed. Existing exported backups are unchanged.</p><button type="button" disabled={busy} onClick={async()=>{setBusy(true);setError('');try{await onDelete(e.id);if(revises===e.id)setRevises('');setDeleteId('')}catch{setError('Could not delete this moment. Please try again.')}finally{setBusy(false)}}}>Confirm deletion</button><button type="button" disabled={busy} onClick={()=>setDeleteId('')}>Cancel</button></div>:<button type="button" disabled={busy} onClick={()=>setDeleteId(e.id)}>Delete thinking moment</button>}</li>)}</ol>}
 <form onSubmit={async e=>{e.preventDefault();if(busy||!words.trim())return;setBusy(true);setError('');try{await onSave({words,kind,voice,context:context.trim()||undefined,revises:revises||undefined});setWords('');setContext('');setRevises('')}catch{setError('Could not save this moment. Your words are still here.')}finally{setBusy(false)}}}>
 <label className="field"><span>Whose words?</span><select value={voice} onChange={e=>setVoice(e.target.value as UnderstandingEntry['voice'])}><option value="child">Child</option><option value="parent">Parent</option></select></label>
 <label className="field"><span>Kind of thinking</span><select value={kind} onChange={e=>setKind(e.target.value as UnderstandingEntry['kind'])}>{understandingKinds.map(k=><option key={k} value={k}>{k}</option>)}</select></label>
 <label className="field"><span>Words to remember</span><textarea value={words} onChange={e=>setWords(e.target.value)} required/></label>
 <label className="field"><span>Context (optional)</span><input value={context} onChange={e=>setContext(e.target.value)}/></label>
 {entries.length>0&&<label className="field"><span>Revisits earlier thinking (optional)</span><select value={revises} onChange={e=>setRevises(e.target.value)}><option value="">No link</option>{entries.map(e=><option key={e.id} value={e.id}>{e.words}</option>)}</select></label>}
 <button type="submit" disabled={busy||!words.trim()}>Save thinking moment</button>{error&&<p role="alert">{error}</p>}
 </form></details>
}

function App({ scoped }: {scoped?: ScopedJournal}) {
  const store = scoped ?? journalStore
  const selectedChild = useLocalChild()
  const [journal, setJournal] = useState(() => store.read())
  const [fullToolkit, setFullToolkit] = useState<Set<string>>(() => { try { return new Set(JSON.parse(sessionStorage.getItem('llc.fullToolkit') ?? '[]')) } catch { return new Set() } })
  const openFullToolkit = (key: string) => setFullToolkit(current => { const next = new Set(current).add(key); try { sessionStorage.setItem('llc.fullToolkit', JSON.stringify([...next])) } catch { /* this visit only */ } return next })
  const [menuOpen, setMenuOpen] = useState(false)
  const [captureDraft, setCaptureDraft] = useState('')
  const [closer, setCloser] = useState<{words:string;context:string}>()
  const [{ route, legacy }, setNavigation] = useState(() => readNavigation(getRoute(), journal))
  const [filter, setFilter] = useState<Kind>('All')
  const [message, setMessage] = useState('')
  const [privateQuestion,setPrivateQuestion] = useState('')
  const [wonderQuery,setWonderQuery] = useState('')
  const [showArchived,setShowArchived] = useState(false)
  const [confirmErase,setConfirmErase] = useState(false)
  const [erasing,setErasing] = useState(false)
  const [eraseError,setEraseError] = useState('')
  const [restoreCandidate,setRestoreCandidate]=useState<Journal|null>(null)
  const [restoreError,setRestoreError]=useState('')
  const [restoring,setRestoring]=useState(false)
  const restoreRequest=useRef(0)
  const restoreBaseline=useRef('')
  const main = useRef<HTMLElement>(null)
  const [section, selected, explorationId] = route.split('/')
  const question = journal.questions.find(item => item.id === selected)
  const inquiries = journal.inquiries ?? []
  const savedInquiry = selected === 'moment' ? inquiries.find(item => item.id === explorationId) : undefined
  const sourceObservation = selected === 'observation' ? journal.observations.find(item => item.id === explorationId) : undefined
  const sourceQuestion = selected === 'question' ? journal.questions.find(item => item.id === explorationId) : undefined
  const observation = journal.observations.find(item => item.id === selected)
  const editingExploration = legacy?.resumeStep === undefined ? legacy : undefined
  const source = savedInquiry?.source ?? (sourceObservation ? { kind:'observation' as const, id:sourceObservation.id }
    : sourceQuestion || (!explorationId && question) ? { kind:'question' as const, id:(sourceQuestion ?? question)!.id } : undefined)
  const inquiry = savedInquiry ?? inquiries.find(item => item.source.id === source?.id && item.source.kind === source.kind)
  const inquiryObservation = source?.kind === 'observation' ? journal.observations.find(item => item.id === source.id) : undefined
  const inquiryContext = inquiryObservation ? [inquiryObservation.senses,inquiryObservation.surprise,inquiryObservation.question].filter(Boolean).join('\n') : undefined
  const inquiryWords = inquiry?.words ?? sourceObservation?.title ?? sourceQuestion?.title ?? question?.title
  const date = new Date()
  const carrying = journal.questions.filter(q=>!q.archived)
  useEffect(() => {
    function change() {
      const next = getRoute()
      setPrivateQuestion('')
      try { setNavigation(readNavigation(next, store.read())) }
      catch { setMessage('Journal storage needs recovery. Your data has been retained.') }
      if (next.startsWith('library/')) setFilter('All')
      main.current?.focus()
      window.scrollTo(0, 0)
    }
    function sync(event: StorageEvent) {
      if (scoped) return
      if (event.key !== null && event.key !== 'learning-compass.journal.v1') return
      try { setJournal(store.read()) }
      catch { setMessage('Journal storage needs recovery. Your data has been retained.') }
    }
    window.addEventListener('hashchange', change)
    window.addEventListener('storage', sync)
    return () => { window.removeEventListener('hashchange', change); window.removeEventListener('storage', sync) }
  }, [])
  useEffect(() => {
    if (section === 'library' && selected) document.getElementById('entry-' + selected)?.scrollIntoView({ block: 'nearest' })
  }, [section, selected])
  async function commit(update: (latest: Journal) => Journal, next: string, notice: string) {
    const updated = await store.update(latest => {
      const candidate = update(latest)
      // Compare records rather than rejecting unrelated edits to historical entries.
      const previous = new Set([ ...latest.observations, ...latest.questions, ...latest.explorations, ...(latest.inquiries ?? []), ...(latest.understanding ?? []) ].map(item=>JSON.stringify(item)))
      for (const item of [...candidate.observations,...candidate.questions,...candidate.explorations,...(candidate.inquiries ?? []),...(candidate.understanding ?? [])]) {
        const encoded = JSON.stringify(item)
        if (!previous.has(encoded) && (reproductiveInquiry(encoded) || bodySafetyInquiry(encoded))) throw new Error('Sensitive details are not saved by default. Use Explore without saving in Wonder.')
      }
      return candidate
    })
    if (scoped && !scoped.active()) return
    setJournal(updated)
    setFilter('All')
    setMessage(notice)
    location.hash = next
  }
  // B02 Capture a wonder: a question is kept as a question, anything else as a noticing; the optional context is
  // kept with it. Continue opens its inquiry; Save for another time returns to Today. Sensitive words are refused
  // by commit() as everywhere else.
  function keepWonder(words: string, context: string, open: boolean) {
    const asking = /\?\s*$/.test(words) || /^(why|how|what|where|when|who|which|is|are|can|could|do|does|did|will|would|should)\b/i.test(words)
    const notice = open ? 'Wonder saved.' : 'Saved for another time.'
    setCaptureDraft(''); setCloser(undefined)
    if (asking) {
      const question = { ...makeQuestion(words), context: context || undefined }
      return commit(latest => ({...latest, questions:[question, ...latest.questions]}), open ? inquiryRoute({kind:'question',id:question.id}) : 'today', notice)
    }
    const observation: Observation = { id:crypto.randomUUID(), date:dateKey(), title:words, place:'', senses:context, surprise:'' }
    return commit(latest => ({...latest, observations:[observation, ...latest.observations]}), open ? inquiryRoute({kind:'observation',id:observation.id}) : 'today', notice)
  }
  function saveObservation(observation: Observation, editing: boolean) {
    const { question, date, id } = observation
    return commit(latest => {
      const linked = latest.questions.find(item => item.observationId === id)
      const questions = !question ? latest.questions : linked
        ? latest.questions.map(item => item.id === linked.id ? { ...item, title:question } : item)
        : [{...makeQuestion(question, date), observationId:id}, ...latest.questions]
      return {
        ...latest,
        observations: editing ? latest.observations.map(item => item.id === id ? {...item, ...observation} : item) : [observation, ...latest.observations],
        questions,
      }
    }, 'library/' + id, editing ? 'Observation updated.' : 'Observation saved.')
  }

  function saveExploration(question: Question, entry: Exploration | undefined, notes: string[], photo: string | undefined, resumeStep?: number) {
    if (resumeStep === undefined && !notes.some(Boolean) && !photo) throw new Error('Add a note or picture before saving.')
    const id = entry?.id ?? crypto.randomUUID()
    return commit(latest => {
      const previous = latest.explorations.find(item => item.id === id)
      const anotherDraft = latest.explorations.some(item => item.questionId === question.id && item.id !== id && item.resumeStep !== undefined)
      if (!previous && anotherDraft) throw new Error('A draft was saved in another tab. Reopen this question to continue it.')
      if (entry && JSON.stringify(previous) !== JSON.stringify(entry)) {
        throw new Error('This exploration changed in another tab. Your edits are still here. Copy any notes you want to keep, then reopen the entry.')
      }
      const finishing = resumeStep === undefined && (!previous || previous.resumeStep !== undefined)
      const addingFollowUp = resumeStep === undefined && !previous?.followUpQuestionId && !previous?.notes[6]
      const followUp = (finishing || addingFollowUp) && notes[6] ? {...makeQuestion(notes[6]),parentQuestionId:question.id} : undefined
      const followUpQuestionId = followUp?.id ?? previous?.followUpQuestionId
      const questions = followUp ? [followUp, ...latest.questions] : followUpQuestionId && notes[6]
        ? latest.questions.map(item => item.id === followUpQuestionId ? { ...item, title:notes[6] } : item)
        : latest.questions
      const exploration = { ...previous, id, questionId:question.id, date:previous?.date ?? dateKey(), notes, photo, resumeStep, followUpQuestionId }
      return {
        ...latest,
        explorations: previous ? latest.explorations.map(item => item.id === id ? exploration : item) : [exploration, ...latest.explorations],
        questions,
      }
    }, 'library/' + id, resumeStep === undefined ? (entry?.resumeStep === undefined && entry ? 'Exploration updated.' : 'Exploration saved.') : 'Exploration saved for later.')
  }
  function saveInquiry(item: Inquiry, original?: Inquiry, branch?: {words:string; resourceId?:string}) {
    const question = branch && { ...makeQuestion(branch.words), parentInquiry:{inquiryId:item.id,resourceId:branch.resourceId},parentQuestionId:item.source.kind==='question'?item.source.id:undefined }
    return commit(latest => {
      const records = latest.inquiries ?? []
      const previous = records.find(record => record.source.id === item.source.id && record.source.kind === item.source.kind)
      if (JSON.stringify(previous) !== JSON.stringify(original)) {
        throw new Error('This inquiry changed in another tab. Your words are still here. Copy what you want to keep, then reopen the entry.')
      }
      return { ...latest, questions:question ? [question,...latest.questions] : latest.questions, inquiries:previous ? records.map(record => record.id === item.id ? item : record) : [item, ...records] }
    }, question ? inquiryRoute({kind:'question',id:question.id}) : 'library/' + item.id, question ? 'New wonder linked.' : 'Moment saved.')
  }

  function inquiryLink(source: InquirySource, words: string) {
    const saved = inquiries.find(item => item.source.id === source.id && item.source.kind === source.kind)
    const suggestion = saved ? saved.invitation : composeEncounter({ words, moments:[], kind:source.kind },encounterPack).invitation
    return <div className="inquiry-preview">
      {suggestion && <><p className="eyebrow">Suggested next step</p><p>{suggestion.prompt}</p></>}
      <a className="text-link" href={'#' + inquiryRoute(source)}>{saved ? 'Continue this inquiry' : source.kind === 'question' ? 'Explore this question' : 'Explore this noticing'}</a>
    </div>
  }

  const questionRows = (items: Journal['questions']) => <div className="question-rows">{items.map(item => <a className="question-row" key={item.id} href={'#' + inquiryRoute({ kind:'question', id:item.id })}><MessageCircle size={17}/><span>{item.title}</span><ChevronRight size={17}/></a>)}</div>
  const entries = [
    ...journal.observations.map(item => {
      const linked = journal.questions.find(question => question.observationId === item.id)
      return {...item, kind:'Observations', label:'Observation', detail:<>
        {item.place && <p>{item.place}</p>}{item.senses && <p>{item.senses}</p>}
        {item.surprise && <p><strong>What surprised us</strong> {item.surprise}</p>}
        {inquiryLink({ kind:'observation', id:item.id }, item.title)}
        {linked ? <a className="text-link" href={'#library/' + linked.id}>{linked.title}</a> : item.question && <p><strong>What we wondered</strong> {item.question}</p>}
      </>, editHref:'#observe/' + item.id}
    }),
    ...journal.questions.map(item => ({...item, kind:'Questions', label:'Question', detail:<div>
      {inquiryLink({ kind:'question', id:item.id }, item.title)}
      {item.intention && <p><strong>Discovery intention</strong> {item.intention}</p>}{item.context && <p><strong>Context</strong> {item.context}</p>}{item.parentQuestionId && <a className="text-link" href={'#library/'+item.parentQuestionId}>View previous question</a>}
      <UnderstandingTimeline key={item.id} entries={understandingJourney(journal,item.id)} onDelete={id=>commit(latest=>deleteUnderstanding(latest,id),'library/'+item.id,'Thinking moment deleted.')} onSave={entry=>commit(latest=>appendUnderstanding(latest,{...entry,id:crypto.randomUUID(),questionId:item.id,date:dateKey()}),'library/'+item.id,'Thinking moment saved.')}/>
      {item.parentInquiry && <a className="text-link" href={'#library/' + item.parentInquiry.inquiryId}>View previous inquiry</a>}
      {item.observationId && <a className="text-link" href={'#library/' + item.observationId}>View source observation</a>}
    </div>, editHref:'#wonder/' + item.id})),
    ...inquiries.map(item => ({
      id:item.id, date:item.date, title:item.words, kind:'Explorations', label:'Inquiry',
      photo:undefined, hasPhotos:item.moments.some(moment => moment.photo), editHref:undefined,
      detail:<>
        {item.moments.length > 0 && <ol className="inquiry-moments">{item.moments.map((moment, index) => <li key={index}>
          <time dateTime={moment.recordedAt}>{new Date(moment.recordedAt).toLocaleString()}</time>
          <h3>{moment.invitation.prompt}</h3>
          {moment.resourceFeedback && <p><strong>{moment.resourceFeedback.familyTitle ??
            encounterPack.resources.find(resource => resource.status === "approved" && resource.id === moment.resourceFeedback?.resourceId)?.title ??
            'Resource or activity'}</strong>{moment.resourceFeedback.status && <> · {feedbackLabels[moment.resourceFeedback.status]}</>}</p>}
          {moment.response && <p>{moment.response}</p>}
          {moment.refinedQuestion && <p><strong>Question in their own words</strong>{' '}{moment.refinedQuestion}</p>}
          {moment.photo && <img className="entry-photo" src={moment.photo} alt="Photo or drawing from this moment"/>}
        </li>)}</ol>}
        <div className="entry-actions">
          <a className="text-link" href={'#explore/moment/' + item.id}>Continue this inquiry</a>
          <a className="text-link" href={'#library/' + item.source.id}>View source {item.source.kind}</a>
          {journal.questions.filter(question => question.parentInquiry?.inquiryId === item.id).map(question =>
            <a className="text-link" key={question.id} href={'#' + inquiryRoute({kind:'question',id:question.id})}>{question.title}</a>)}
        </div>
      </>,
    })),
    ...journal.explorations.flatMap(item => {
      const title = journal.questions.find(question => question.id === item.questionId)?.title ?? 'Our exploration'
      const route = '#explore/' + item.questionId
      const entry = {...item, title, kind:'Explorations', label:item.resumeStep === undefined ? 'Exploration' : 'Exploration in progress',
        editHref:item.resumeStep === undefined ? route + '/' + item.id : undefined,
        detail:<>
          <dl>{steps.map((step, i) => item.notes[i] && <div key={step}><dt>{step}</dt><dd>{item.notes[i]}</dd></div>)}</dl>
          <div className="entry-actions">
            {item.resumeStep !== undefined && <a className="text-link" href={route + '/' + item.id}>Resume exploration</a>}
            {item.followUpQuestionId && <a className="text-link" href={'#library/' + item.followUpQuestionId}>View follow-up question</a>}
          </div>
        </>}
      return item.resumeStep === undefined && item.notes[5] ? [entry, {...entry, photo:undefined, id:item.id + '-discovery', kind:'Discoveries', label:'Discovery', title:item.notes[5]}] : [entry]
    }),
  ].sort((a, b) => b.date.localeCompare(a.date))
  const recent = entries.filter(item => ['Discoveries','Observations'].includes(item.kind)).slice(0, 3)
  return <>
    <header className="site-header"><div className="header-inner">
      <a className="brand" href="#today"><LogoMark/><span><small>LIVING LEARNING</small>Compass</span></a>
      <button type="button" className="menu-button" aria-label="Menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(v => !v)}>{menuOpen ? <X size={24}/> : <Menu size={24}/>}</button>
      <nav className="app-nav" aria-label="Main navigation">{routes.map(([id, label, Icon]) => <a key={id} href={'#'+id} onClick={() => setMenuOpen(false)} aria-current={(navOwner[section] ?? section) === id ? 'page' : undefined}><Icon size={17}/>{label}</a>)}</nav>
    </div></header>
    <main ref={main} tabIndex={-1} className="shell">
      {message && <div className="notice" role="status">{message}<button onClick={() => setMessage('')} aria-label="Dismiss message">×</button></div>}
      {section === 'parent-explore' && <ParentExplore id={selected} onWonder={(words, context) => keepWonder(words, context, true)}/>}
      {menuOpen && <div className="menu-sheet" role="dialog" aria-label="Menu">
        <details open><summary>A guide for parents</summary><p>Begin with something your child notices or wonders about. You do not need to know every answer.</p><p>Listen to their own words, explore together, and offer one invitation at a time. It is fine to say you do not know, to pause, or to return another day.</p><p>This is a parent-facing companion. Preview resources and supervise activities before sharing them.</p></details>
        <a className="text-link" href="#library" onClick={() => setMenuOpen(false)}>Journal privacy and backup</a>
      </div>}
      {section === 'today' && <TodayHome childLabel="Your child" onBegin={async words => { setCaptureDraft(words); location.hash = 'capture' }}
        recent={carrying[0] ? {title:carrying[0].title, href:'#' + inquiryRoute({kind:'question',id:carrying[0].id}), photo:carrying[0].photo} : undefined}/>}
      {section === 'capture' && <CaptureWonder key={captureDraft} childLabel="Your child" initial={captureDraft}
        onContinue={async (words, context) => { setCloser({words, context}); location.hash = 'closer' }} onSave={(words, context) => keepWonder(words, context, false)}/>}
      {section === 'closer' && (closer ? <CloserToWonder key={closer.words} childLabel="Your child" words={closer.words}
        onExplore={(began, thoughts) => keepWonder(closer.words, [closer.context, 'Began: ' + began, thoughts && 'Child’s thoughts: ' + thoughts].filter(Boolean).join('\n'), true)}
        onSkip={() => keepWonder(closer.words, closer.context, true)}/>
        : <p>Start from <a className="text-link" href="#today">Today</a> to capture a wonder.</p>)}
      {section === 'games' && games.length > 0 && <Games selected={selected}/>}
      {section === 'intentions' && <>
        <PageHeading label="Today" title="Our intentions">Follow what matters to us.</PageHeading>
        {journal.questions.some(q => q.intention) ? <div className="question-rows">{journal.questions.filter(q => q.intention).map(q =>
          <a key={q.id} className="question-row" href={'#' + inquiryRoute({kind:'question',id:q.id})}><Compass size={17}/><span>{q.intention} <small className="step-hint">· {q.title}</small></span><ChevronRight size={17}/></a>)}</div>
          : <p>When your child says what they want to discover, it will be kept here.</p>}
      </>}
      {(section === 'living-library' || section === 'inner-compass') && <>
        <PageHeading label={section === 'inner-compass' ? 'Inner Compass' : 'Library'} title={section === 'inner-compass' ? 'Inner Compass' : 'Living Library'}>{section === 'inner-compass' ? 'This space is being designed with you next.' : 'Books, music, pictures and videos you saved from your wonders, kept for another day.'}</PageHeading>
        {section === 'living-library' && <SavedLibrary/>}
      </>}
      {section === 'observe' && <>
        <PageHeading label="Observe" title={observation ? 'Edit observation' : 'Make a field note'}>Put what you noticed into your own words.</PageHeading>
        {selected && !observation ? <p>That observation could not be found. <a className="text-link" href="#library">Open the journal</a></p>
          : <ObservationForm key={observation?.id ?? 'new'} entry={observation} save={entry => saveObservation(entry, Boolean(observation))}/>}
      </>}
      {section === 'wonder' && <>
        <PageHeading label="Wonder" title={question ? 'Edit question' : 'Keep a question'}>Write down a question in your child’s own words. You can come back to it anytime.</PageHeading>
        {!selected && <section className="collection"><h2>Explore without saving</h2><p>For private or sensitive questions, use this temporary parent preview. Nothing entered here is added to the journal. Clear it before sharing the device.</p><label className="field"><span>Private question</span><textarea value={privateQuestion} onChange={e=>setPrivateQuestion(e.target.value)}/></label>{privateQuestion.trim() && <SubjectKnowledge key={privateQuestion} eveningSky={false} words={privateQuestion}/>}<button type="button" onClick={()=>setPrivateQuestion('')}>Clear private question</button></section>}
        {selected && !question ? <p>That question could not be found. <a className="text-link" href="#library">Open the journal</a></p> :
          <Form key={question?.id ?? 'new'} action={question ? 'Save changes' : 'Save question'} attachments initialPhoto={question?.photo} save={(data, photo) => {
            const title = originalText(data,'title')
            const intention = originalText(data,'intention') || undefined
            const context = originalText(data,'context') || undefined
            if (!title.trim()) throw new Error('Write the question you want to keep.')
            if (reproductiveInquiry([title,intention,context].filter(Boolean).join(' ')) || bodySafetyInquiry([title,intention,context].filter(Boolean).join(' '))) throw new Error('Use Explore without saving for this question. Sensitive details are not saved by default.')
            if (question) {
              return commit(latest => ({
                ...latest,
                questions:latest.questions.map(item => item.id === question.id ? {...item, title, photo, intention, context} : item),
                observations:latest.observations.map(item => item.id === question.observationId && item.question ? {...item, question:title} : item),
                explorations:latest.explorations.map(item => item.followUpQuestionId === question.id && item.notes[6]
                  ? {...item, notes:item.notes.map((note, index) => index === 6 ? title : note)} : item),
              }), 'library/' + question.id, 'Question updated.')
            } else {
              const newQuestion = { ...makeQuestion(title), photo, intention, context }
              return commit(latest => ({...latest, questions:[newQuestion, ...latest.questions]}), 'library/' + newQuestion.id, 'Question saved.')
            }
          }}><Field name="title" label="What are we wondering?" placeholder="Why do some leaves have different shapes?" value={question?.title} required/><Field name="intention" label="What does your child want to discover? (optional)" value={question?.intention} multiline/><Field name="context" label="Where did this question come from? (optional)" value={question?.context} multiline/></Form>}
        {!selected && <section className="collection"><h2>Living Wonders</h2><p>Return whenever curiosity returns. Nothing needs to be completed.</p><label className="field"><span>Recall a question</span><input value={wonderQuery} onChange={e=>setWonderQuery(e.target.value)} /></label><label><input type="checkbox" checked={showArchived} onChange={e=>setShowArchived(e.target.checked)}/> Include archived wonders</label>{(wonderQuery.trim()?recallUnderstanding(journal,wonderQuery,showArchived):findWonders(journal.questions,'',showArchived).map(question=>({question,matching:[],score:0}))).map(({question:q,matching})=><div key={q.id} className="question-rows"><a className="question-row" href={'#library/'+q.id}>{q.title}{q.archived?' (archived)':''}</a>{q.intention&&<p>{q.intention}</p>}{q.context&&<p>{q.context}</p>}{matching.map(e=><p key={e.id}><strong>Earlier {e.kind} · {e.voice}</strong> {e.words}</p>)}<button type="button" onClick={()=>{void commit(j=>setWonderArchived(j,q.id,!q.archived),'wonder',q.archived?'Wonder restored.':'Wonder archived.').catch(()=>setMessage('Could not update wonder. Please try again.'))}}>{q.archived?'Restore':'Archive'}</button></div>)}</section>}
      </>}
      {section === 'explore' && source && inquiryWords && !legacy && !fullToolkit.has(source.kind + '/' + source.id) && !(selectedChild && selectedChild.band!=='6-9') ?
        <QuestionScreen key={route} words={inquiryWords} childLabel="Your child" atlasId={(sourceQuestion?.context ?? sourceObservation?.senses ?? '').match(/^Atlas concept: (\S+)$/m)?.[1]} began={wonderBegan(sourceQuestion?.context ?? sourceObservation?.senses)}
          released={releasedConcepts} loadDrafts={loadFounderDrafts} toolkit={inquiryToolkit(inquiryWords, source.kind)}
          onNewWonder={() => { setCaptureDraft(''); location.hash = 'capture' }} onFullToolkit={() => openFullToolkit(source.kind + '/' + source.id)}
          onFollowInquiry={question => { setCaptureDraft(question); location.hash = 'capture' }}
          onJournalNote={(note, project) => saveObservation({id:crypto.randomUUID(), date:dateKey(), title:note, place:'', senses:'From the project: ' + project + '\nWonder: ' + inquiryWords, surprise:''}, false)}
          parentHref={(inquiry?.parent ?? sourceQuestion?.parentInquiry) ? '#explore/moment/' + (inquiry?.parent ?? sourceQuestion?.parentInquiry)!.inquiryId : undefined}
          onRemember={() => saveInquiry({id:inquiry?.id ?? crypto.randomUUID(), date:inquiry?.date ?? new Date().toISOString(), source, words:inquiryWords,
            moments:inquiry?.moments ?? [], invitation:inquiry?.invitation ?? null, skipped:inquiry?.skipped ?? [], override:inquiry?.override, parent:inquiry?.parent}, inquiry)}/>
      : section === 'explore' && <>
        <PageHeading label={editingExploration ? 'Edit exploration' : legacy ? 'Saved exploration' : 'Explore'}
          title={legacy ? question!.title : inquiryWords ?? 'Follow a noticing or a question'}>
          {legacy ? 'Return to the notes you saved.' : source ? 'Try an invitation together, or stay with what you noticed.' : 'Choose something from your journal, or capture a new moment.'}
        </PageHeading>
        {legacy && question ? <ExplorationForm key={route} entry={legacy} editing={Boolean(editingExploration)}
          save={(original, notes, photo, resumeStep) => saveExploration(question, original, notes, photo, editingExploration ? undefined : resumeStep)}/>
        : source && inquiryWords && selectedChild && selectedChild.band!=='6-9'
          ? <p>Guided invitations are validated for ages 6–9 in this preview. You can still keep and revisit this child’s notes.</p>
        : source && inquiryWords ? <InquiryGuide key={route} source={source} words={inquiryWords} sourceContext={inquiryContext} entry={inquiry} parent={inquiry?.parent ?? sourceQuestion?.parentInquiry} save={saveInquiry}/>
        : selected ? <p>That entry could not be found. <a className="text-link" href="#library">Open the journal</a></p>
        : <>
          <div className="form-actions"><a className="button" href="#observe">Capture a noticing</a><a className="secondary-button" href="#wonder">Capture a wondering</a></div>
          <a className="text-link browse-leaf" href="#parent-explore">Explore the World</a>
          <section className="collection"><h2>Our questions</h2>{questionRows(journal.questions)}</section>
          {journal.explorations.some(item => item.resumeStep !== undefined) && <section className="collection"><h2>Saved exploration drafts</h2>
            {journal.explorations.filter(item => item.resumeStep !== undefined).map(item => <a className="question-row" key={item.id} href={'#explore/' + item.questionId + '/' + item.id}>
              <Telescope size={17}/><span>{journal.questions.find(question => question.id === item.questionId)?.title ?? 'Saved exploration'}</span><ChevronRight size={17}/>
            </a>)}
          </section>}
          <section className="collection"><h2>Our observations</h2><div className="question-rows">{journal.observations.map(item =>
            <a key={item.id} className="question-row" href={'#' + inquiryRoute({kind:'observation',id:item.id})}><Eye size={17}/><span>{item.title}</span><ChevronRight size={17}/></a>
          )}</div></section>
        </>}
      </>}
      {section === 'library' && <>
        <PageHeading label="Journal" title="Our field journal">Revisit the things you noticed, the questions you kept and what you found along the way.</PageHeading>
        <div className="journal-backup">
          <p>This journal is stored in this browser on this device. Anyone with access to this browser profile may be able to read it. Avoid recording identifying or sensitive details that are not needed for learning. Download a copy of your notes and images if you wish, and keep that file private. You can restore a supported backup below after reviewing and confirming replacement. Clearing browser data may erase your journal; exported copies are not erased when you delete a journal entry.</p>
          <button className="secondary-button" onClick={() => { if (!scoped) downloadJournal(store.read()); else void scoped.exportJournal().then(journal=>{if(scoped.active())downloadJournal(journal)}).catch(()=>setMessage('Could not export this child’s journal.')) }}>Download JSON backup</button>
          {!scoped && <div><label>Choose journal backup<input style={{display:"block",width:"100%",minWidth:0,maxWidth:"100%",boxSizing:"border-box"}} type="file" accept=".json,application/json" disabled={restoring||erasing||confirmErase} onChange={async e=>{const file=e.target.files?.[0];e.target.value='';const request=++restoreRequest.current;setRestoreCandidate(null);setRestoreError('');if(!file)return;try{if(file.size>12000000)throw new Error('Large backup');const candidate=parseJournalBackup(await file.text());if(request===restoreRequest.current){restoreBaseline.current=JSON.stringify(store.read());setRestoreCandidate(candidate)}}catch{if(request===restoreRequest.current)setRestoreError('This backup is invalid, too large or unsupported. Your journal has not changed.')}}}/></label>
          {restoreCandidate&&<div role="group" aria-label="Confirm journal restoration"><p>Backup contains {restoreCandidate.observations.length} observations, {restoreCandidate.questions.length} questions, {restoreCandidate.explorations.length} explorations, {restoreCandidate.inquiries?.length??0} inquiries and {restoreCandidate.understanding?.length??0} thinking moments.</p><p>Restoring replaces your current saved journal and clears temporary learning drafts in this tab. Download a backup first if needed. Close other journal tabs before restoring.</p><button type="button" disabled={restoring} onClick={()=>{++restoreRequest.current;setRestoreCandidate(null)}}>Cancel restoration</button><button type="button" disabled={restoring||erasing} onClick={async()=>{setRestoring(true);setRestoreError('');try{await commit(latest=>{if(JSON.stringify(latest)!==restoreBaseline.current)throw new Error('Journal changed');return restoreCandidate},'library','Journal backup restored.');for(const key of scoped ? [] : Object.keys(sessionStorage)){if(['learning-compass.encounter.v1.','learning-compass.draft.v1.','learning-compass.draft.context.v1.'].some(prefix=>key.startsWith(prefix)))sessionStorage.removeItem(key)};setRestoreCandidate(null)}catch{setRestoreError('Could not restore the backup. Your journal may have changed; select the backup again and review before replacing.')}finally{setRestoring(false)}}}>Replace journal with backup</button></div>}{restoreError&&<p role="alert">{restoreError}</p>}</div>}
          <div><button type="button" className="secondary-button" disabled={erasing||restoring} onClick={()=>{++restoreRequest.current;setRestoreCandidate(null);setConfirmErase(true);setEraseError('')}}>Delete all journal records</button>{confirmErase&&<div role="group" aria-label="Confirm journal deletion"><p>This permanently clears saved observations, questions, discoveries, images and thinking moments in {scoped ? 'the selected child’s workspace, including Living Timeline. Previously downloaded copies remain with you.' : 'this browser. Drafts in this tab are also cleared. Drafts in other open tabs may remain; close those tabs first. Exported backups are unchanged. Download a backup first if you want to keep a copy.'}</p><button type="button" disabled={erasing} onClick={()=>setConfirmErase(false)}>Cancel</button><button type="button" disabled={erasing} onClick={async()=>{setErasing(true);setEraseError('');try{if(scoped){await scoped.erase();setJournal(scoped.read());setMessage('Saved child records deleted.')}else await commit(()=>({observations:[],questions:[],explorations:[],inquiries:[],understanding:[]}),'library','Journal records deleted.');for(const key of scoped ? [] : Object.keys(sessionStorage)){if(['learning-compass.encounter.v1.','learning-compass.draft.v1.','learning-compass.draft.context.v1.'].some(prefix=>key.startsWith(prefix)))sessionStorage.removeItem(key)};setConfirmErase(false)}catch{setEraseError('Could not clear the journal. Please try again.')}finally{setErasing(false)}}}>Permanently delete journal records</button></div>}{eraseError&&<p role="alert">{eraseError}</p>}</div>
        </div>
        <div className="filters" role="group" aria-label="Filter journal">{kinds.map(kind => <button key={kind} aria-pressed={filter === kind} onClick={() => {setFilter(kind); if (selected) location.hash = 'library'}}>{kind}</button>)}</div>
        <section className="timeline" aria-label="Journal entries">
          {entries.filter(entry => filter === 'All' || (filter === 'Photos & drawings' ? entry.photo || ('hasPhotos' in entry && entry.hasPhotos) : entry.kind === filter)).map(entry => <details id={'entry-' + entry.id} key={entry.id + (entry.id === selected ? '-selected' : '')} open={entry.id === selected || undefined}><summary><span className="eyebrow">{entry.label} · {readable(entry.date)}</span><strong>{entry.title}</strong><ChevronRight size={19}/></summary><div className="entry-detail">{entry.detail}{entry.photo && <img className="entry-photo" src={entry.photo} alt={'Journal attachment for ' + entry.title}/>}
            {entry.editHref && <div className="entry-actions"><a className="text-link" href={entry.editHref}>Edit {entry.kind === 'Discoveries' ? 'exploration' : entry.label.toLowerCase()}</a></div>}
          </div></details>)}
          {filter === 'Photos & drawings' && !entries.some(entry => entry.photo || ('hasPhotos' in entry && entry.hasPhotos)) && <p>Photos and pictures of drawings you attach to entries will appear here.</p>}
        </section>
      </>}
      {!['parent-explore','observe','wonder','capture','closer','intentions',...(games.length ? ['games'] : [])].includes(section) && !routes.some(([id]) => id === section) && <PageHeading label="Field journal" title="Page not found"><a href="#today">Return to Today</a></PageHeading>}
    </main>
    <footer><div><Compass size={18}/> Learning Compass</div><span>Your journal entries are saved in this browser.</span></footer>
  </>
}

const root=createRoot(document.getElementById('root')!)
if(document.querySelector('meta[name=llc-mode][content=local-family]')) root.render(<LocalFamily renderWorkspace={scoped=><App scoped={scoped}/>}/>); else try {journalStore.read();root.render(<App/>)} catch {root.render(<main role="alert"><h1>Journal needs recovery</h1><p>Your stored data has not been overwritten. Please keep this browser's storage intact and seek technical help before continuing.</p><button onClick={()=>{const raw=journalStore.exportRaw();if(raw===null)return;const url=URL.createObjectURL(new Blob([raw],{type:'application/octet-stream'}));const a=document.createElement('a');a.href=url;a.download='journal-recovery.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}}>Export private recovery copy</button><p>Keep this file private; it may contain family observations and images.</p></main>)}
