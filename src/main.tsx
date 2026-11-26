import { feedbackLabels, practices } from './thinking-practices'
import type { FeedbackStatus } from './thinking-practices'
import { createRoot } from "react-dom/client"
import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import { BookOpen, ChevronRight, Compass, Eye, House, Leaf, MessageCircle, Plus, Sprout, Sun, Telescope, Upload } from 'lucide-react'
import { dateKey, downloadJournal, hints, journalStore, prepareImage, readable, steps } from './journal'
import type { Exploration, Inquiry, InquirySource, Journal, Observation, Question } from './journal'
import { facilitationQuestions } from './facilitation'
import { composeEncounter, eveningSkyKnowledge, routines } from './encounter'
import type { InquiryMoment, Invitation, Routine } from './encounter'
import { pilotPack, resourceKinds } from './pedagogy'
import type { Resource, ResourceKind } from './pedagogy'
import verifiedToolkit from 'virtual:compass-toolkit'
import './style.css'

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

function PageHeading({ label, title, children }: {label: string; title: string; children: ReactNode}) {
  return <header className="page-heading"><p className="eyebrow">{label}</p><h1>{title}</h1><p>{children}</p></header>
}
function Field({ name, label, placeholder, multiline, required, type = 'text', value }: {name: string; label: string; placeholder?: string; multiline?: boolean; required?: boolean; type?: string; value?: string}) {
  return <label className="field"><span>{label}</span>{multiline ? <textarea name={name} placeholder={placeholder} required={required} defaultValue={value} rows={3}/> : <input name={name} type={type} defaultValue={value} placeholder={placeholder} required={required}/>}</label>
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
    {attachments && <PhotoField initialPhoto={initialPhoto} onChange={(photo, pending) => setImage({photo, pending})}/>}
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
const toolkitLabels:Record<ResourceKind,string> = {
  read:'Read', look:'Look', listen:'Listen', online:'Online',
  experiment:'Small experiments', creative:'Creative activities', project:'Optional projects',
}

function ToolkitDetail({resource}: {resource:Resource}) {
  const detail = resource.detail!
  return <>
    <p>{resource.instruction}</p>
    <dl>
      <dt>Time</dt><dd>About {detail.minutes} minutes{resource.kind === 'project' && ' per session'}</dd>
      <dt>Materials</dt><dd>{detail.materials.join(', ') || 'No extra materials'}</dd>
      <dt>How to help</dt><dd>{detail.facilitation}</dd>
      <dt>Safety</dt><dd>{detail.safety}</dd>
    </dl>
    {detail.followUp && <details><summary>Optional follow-up</summary><p>{detail.followUp}</p></details>}
    {resource.href && <p><a href={resource.href} target="_blank" rel="noreferrer">Open resource (new tab)</a></p>}
    <p className="step-hint">Source: {resource.source}</p>
  </>
}

function ResourceGuide({resource}: {resource:Resource}) {
  const guidance = resource.detail?.guidance
  if (!guidance) return null
  return <>
    <details name="resource-guidance">
      <summary>Prompts to try</summary>
      {guidance.practice && <p className="step-hint">{practices[guidance.practice]}</p>}
      <dl>
        <dt>Before</dt><dd>{guidance.before}</dd>
        <dt>As you explore</dt><dd>{guidance.during}</dd>
        <dt>After</dt><dd>{guidance.after}</dd>
      </dl>
    </details>
    {guidance.vocabulary?.length ? <details name="resource-guidance">
      <summary>Words to try</summary>
      <dl>{guidance.vocabulary.map(({word,meaning,example}) => <div key={word}>
        <dt>{word}</dt><dd>{meaning} <em>{example}</em></dd>
      </div>)}</dl>
    </details> : null}
    {guidance.deeper && <details name="resource-guidance">
      <summary>Go a little deeper</summary><p>{guidance.deeper}</p>
    </details>}
  </>
}

function ExperienceFeedback({note, onNote}: {note:string; onNote:(value:string)=>void}) {
  return <details name="resource-guidance">
    <summary>Share what happened</summary>
    <label className="field"><span>Short note (optional)</span>
      <textarea rows={2} maxLength={280} value={note} onChange={event => onNote(event.target.value)}/>
    </label>
    <div className="form-actions">
      {Object.entries(feedbackLabels).map(([status,label]) =>
        <button key={status} className="secondary-button" value={'feedback:' + status}>{label}</button>)}
      {note.trim() && <button className="text-link" value="feedback:note">Keep this note</button>}
    </div>
  </details>
}

function SubjectKnowledge({ eveningSky }: {eveningSky:boolean}) {
  return <p>{eveningSky ? <>{eveningSkyKnowledge}{' '}
    <a href="https://spaceplace.nasa.gov/seasons/en/" rel="noreferrer" target="_blank">NASA Space Place (opens in a new tab)</a></>
    : 'There is no reviewed explanation for this encounter yet. You can share what you know or say you would like to find out together.'}</p>
}

function InquiryGuide({ source, words, sourceContext, entry, save }: {
  source: InquirySource
  words: string
  sourceContext?: string
  entry?: Inquiry
  save: (inquiry: Inquiry, original?: Inquiry) => Promise<void>
}) {
  const [original] = useState(entry)
  const [id] = useState(() => entry?.id ?? crypto.randomUUID())
  const draftKey = 'learning-compass.encounter.v1.' + source.kind + '.' + source.id
  const previousDraftKey = source.kind === 'question' ? 'learning-compass.draft.v1.' + source.id : undefined
  const [draft] = useState(() => {
    try {
      const value = JSON.parse(sessionStorage.getItem(draftKey) ?? 'null')
      return value && value.baseline === JSON.stringify(entry ?? null) && typeof value.response === 'string'
        && Array.isArray(value.moments) && Array.isArray(value.skipped) ? value : null
    } catch { return null }
  })
  const [previousDraft] = useState(() => {
    try { return previousDraftKey ? sessionStorage.getItem(previousDraftKey) ?? '' : '' }
    catch { return '' }
  })
  const [moments, setMoments] = useState<InquiryMoment[]>(draft?.moments ?? entry?.moments ?? [])
  const [skipped, setSkipped] = useState<string[]>(draft?.skipped ?? entry?.skipped ?? [])
  const [override, setOverride] = useState<Routine | undefined>(draft?.override ?? entry?.override)
  const context = { words, sourceContext, kind:source.kind }
  const [projectRequested,setProjectRequested] = useState(false)
  const composed = composeEncounter({...context,moments,override,skipped,projectRequested},encounterPack)
  const availableTools = resourceKinds.filter(kind => kind !== 'project').flatMap(composed.toolkit)
  const [savedInvitation, setInvitation] = useState<Inquiry['invitation']>(() => draft ? draft.invitation
    : entry ? entry.invitation : composed.invitation)
  const focalResource = availableTools.find(r => savedInvitation?.id === 'toolkit:' + r.id)
  const invitation = composed.blocked || (savedInvitation?.id.startsWith('toolkit:') && !focalResource)
    ? composed.invitation : savedInvitation
  const [trying, setTrying] = useState(Boolean(draft?.trying ?? previousDraft) && !composed.blocked)
  const [responseText, setResponseText] = useState<string>(draft?.response ?? previousDraft)
  const [refinedQuestion,setRefinedQuestion] = useState<string>(
    typeof draft?.refinedQuestion === 'string' ? draft.refinedQuestion : '')
  const [questionOpen,setQuestionOpen] = useState(Boolean(refinedQuestion))
  const [resourceNotes, setResourceNotes] = useState<Record<string,string>>(draft?.resourceNotes ?? {})
  const [familyTitle, setFamilyTitle] = useState<string>(draft?.familyTitle ?? '')
  const [familyId,setFamilyId] = useState<string>(() => draft?.familyId ?? 'family:' + crypto.randomUUID())
  const [draftError, setDraftError] = useState(false)
  const [details, setDetails] = useState(false)
  const [section, setSection] = useState('')
  const [resourceIndex, setResourceIndex] = useState<number | null>(null)
  const choosing = details && section === 'approach'
  const thinking = details && section === 'think'
  const thinkRef = useRef<HTMLButtonElement>(null)
  const move = Object.entries(facilitationQuestions).find(([id]) => invitation?.id === 'think-' + id)?.[1]
  const savedChildQuestion = [...moments].reverse().find(moment => moment.refinedQuestion)?.refinedQuestion
  const practice = move && 'practice' in move ? practices[move.practice] : undefined
  const canTry = Boolean(invitation) && !composed.blocked
  const [readyResource,setReadyResource] = useState('')
  const categoryRef = useRef<HTMLButtonElement>(null)
  const detailRef = useRef<HTMLHeadingElement>(null)
  const resourceKind = resourceKinds.find(kind => kind === section)
  const resources = resourceKind ? composed.toolkit(resourceKind) : []
  const resource = resourceIndex === null ? undefined : resources[resourceIndex]
  const selectedResource = section === 'active-resource' ? focalResource : resource
  const reportId = section === 'family-resource' ? familyId : selectedResource?.id
  function updateResourceNote(value:string) {
    if (reportId) setResourceNotes(current => ({...current,[reportId]:value}))
  }
  useEffect(() => {
    if (details && resourceIndex !== null) detailRef.current?.focus()
  }, [details,resourceIndex,section])
  function chooseSection(next: string) {
    setSection(section === next && details ? '' : next)
    setDetails(true)
    setResourceIndex(null)
    setReadyResource('')
    setProjectRequested(false)
  }
  useEffect(() => {
    if (!Object.values(resourceNotes).some(Boolean) && !familyTitle && !trying && !draft && !moments.length && !skipped.length && !responseText && !refinedQuestion && !override
        && !['express','teach'].includes(invitation?.id ?? '') && !/^(?:toolkit:|think-)/.test(invitation?.id ?? '')) return
    try { sessionStorage.setItem(draftKey, JSON.stringify({baseline:JSON.stringify(entry ?? null), moments,
      skipped, override, invitation, response:responseText, refinedQuestion, trying, resourceNotes, familyTitle, familyId})) }
    catch { setDraftError(true) }
  }, [draftKey, entry, draft, moments, skipped, override, invitation, responseText, refinedQuestion, trying, resourceNotes, familyTitle, familyId])
  const [formVersion, setFormVersion] = useState(0)
  const responseRef = useRef<HTMLTextAreaElement>(null)
  const promptRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (trying || thinking) responseRef.current?.focus()
    else if (formVersion) promptRef.current?.focus()
  }, [trying, thinking, formVersion])

  async function handle(_data: FormData, photo?: string, intent?: string) {
    const response = responseText
    const childQuestion = refinedQuestion.trim() ? refinedQuestion : undefined
    const noteInvitation:Invitation = {id:'resource-note',routine:'noticing',prompt:'What happened together',reason:'Optional parent report.'}
    const moment: InquiryMoment | undefined = !composed.blocked && (response.trim() || childQuestion || photo)
      ? { invitation:invitation ?? noteInvitation, response, photo, refinedQuestion:childQuestion, recordedAt:new Date().toISOString() } : undefined
    const feedbackAction = reportId && intent?.startsWith('feedback:')
    const status = feedbackAction ? intent?.slice('feedback:'.length) : undefined
    const feedbackStatus = status && Object.hasOwn(feedbackLabels,status) ? status as FeedbackStatus : undefined
    const writeFeedback = (resourceId:string, status?:FeedbackStatus):InquiryMoment => ({
      invitation:invitation ?? noteInvitation,
      response:resourceNotes[resourceId] ?? '',recordedAt:new Date().toISOString(),
      resourceFeedback:{resourceId,status,familyTitle:resourceId === familyId ? familyTitle || undefined : undefined},
    })
    const pendingFeedback = feedbackAction && reportId ? [writeFeedback(reportId,feedbackStatus)]
      : !intent || intent === 'stop' ? Object.entries(resourceNotes).filter(([,note]) => note.trim()).map(([id]) => writeFeedback(id))
      : []
    const nextMoments = [...moments,...(moment ? [moment] : []),...pendingFeedback]
    if (intent === 'stop' && !original && !nextMoments.length) {
      try { sessionStorage.removeItem(draftKey) } catch { /* journal remains available */ }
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
    },encounterPack).invitation
    const nextInvitation = intent === 'stop' ? null
      : intent === 'express' || intent === 'explain' ? suggestion({intent,thinkTogether:intent === 'explain' ? {response} : undefined})
      : feedbackAction && reportId ? suggestion({feedback:{status:feedbackStatus,response:resourceNotes[reportId] ?? '',current:invitation}})
      : thinkAction ? suggestion({thinkTogether:{response,refine:intent === 'think-refine'}})
      : requestedResourceId ? suggestion({requestedResourceId,readyToTry:readyResource === requestedResourceId})
      : moment || approach || intent === 'skip' || intent === 'suggest' || intent === 'resume' ? suggestion()
        : invitation
    if (!intent || intent === 'stop') {
      await save({ id, source, words, date:original?.date ?? dateKey(), moments:nextMoments,
        skipped:nextSkipped, override:nextOverride, invitation:nextInvitation }, original)
      try {
        sessionStorage.removeItem(draftKey)
        if (previousDraftKey && nextMoments.some(item => item.response === previousDraft)) {
          sessionStorage.removeItem(previousDraftKey)
          sessionStorage.removeItem('learning-compass.draft.context.v1.' + source.id)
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
    setMoments(nextMoments)
    setSkipped(nextSkipped)
    setOverride(nextOverride)
    setInvitation(nextInvitation)
    setTrying(false)
    setResponseText('')
    setRefinedQuestion('')
    setQuestionOpen(false)
    setSection('')
    setDetails(false)
    setResourceIndex(null)
    setReadyResource('')
    setProjectRequested(false)
    setFormVersion(version => version + 1)
  }

  return <Form key={formVersion} action="Save this moment" attachments={trying} save={handle} extraActions={pending => <>
    {canTry && !trying && <button className="secondary-button" type="button" onClick={() => setTrying(true)}>Try this</button>}
    {invitation && trying && !thinking && <button className="secondary-button" value="continue" disabled={pending}>Suggest what’s next</button>}
    {!composed.blocked && invitation && <button className="secondary-button" type="button" aria-expanded={choosing}
      onClick={() => chooseSection('approach')}>Another approach</button>}
    {!invitation && !composed.blocked && <button className="secondary-button" value="resume" disabled={pending}>Pick up this inquiry</button>}
    {canTry && <button className="text-link" value="skip" disabled={pending}>Skip invitation</button>}
    <button className="text-link" value="stop" disabled={pending}>Just observe</button>
  </>}>
    <p className="eyebrow">Suggested next step</p>
    <h2 ref={promptRef} tabIndex={-1}>{focalResource?.title ?? invitation?.prompt ?? 'A good place to pause.'}</h2>
    {invitation?.id === 'teach' && <SubjectKnowledge eveningSky={composed.eveningSky}/>}
    {previousDraft && composed.blocked && <p role="status">A previous draft remains in this browser.</p>}
    {focalResource && !composed.blocked && (details
      ? <p>{focalResource.detail?.safety}</p>
      : <ToolkitDetail resource={focalResource}/>)}
    {focalResource && !composed.blocked && <button type="button" className="text-link"
      aria-expanded={details && section === 'active-resource'} aria-controls="inquiry-toolkit-selection"
      onClick={() => chooseSection('active-resource')}>Explore this resource</button>}
    {invitation && !focalResource && <p className="step-hint">{!invitation.id.startsWith('think-') && !['teach','safety','wait','reflect','express'].includes(invitation.id) && <>{routines[invitation.routine].title} · </>}{invitation.reason}</p>}
    {trying && !thinking && <label className="field"><span>Your child’s words or what happened (optional)</span><textarea ref={responseRef} name="response" rows={3} value={responseText} onChange={event => setResponseText(event.target.value)}/></label>}
    {trying && <p className="step-hint">You can add a photo or drawing, save and return later, or stay with what you noticed.</p>}
    {draftError && <p role="status">Draft storage is unavailable. Save this moment before leaving.</p>}
    {!composed.blocked && <div className="collection inquiry-toolkit">
      <button type="button" className="text-link" aria-expanded={details} aria-controls="inquiry-depth"
        onClick={() => {setDetails(!details);setResourceIndex(null)}}>Explore further</button>
      <div id="inquiry-depth" hidden={!details}>
        <div className="form-actions toolkit-options">
          {([['parent','Next steps'],['knowledge','Subject knowledge'],['expression','Express'],['think','Think together'],['family-resource','Our own activity'],
            ...resourceKinds.map(kind => [kind,toolkitLabels[kind]] as const)] as const).map(([id,label]) =>
            <button key={id} ref={id === 'think' ? thinkRef : section === id ? categoryRef : undefined} className="text-link" type="button" aria-expanded={details && section === id}
              aria-controls="inquiry-toolkit-selection"
              onClick={() => chooseSection(id)}>{label}</button>)}
        </div>
        <div id="inquiry-toolkit-selection">
    {section === 'approach' && <fieldset className="approach-picker">
      <legend>Choose an approach</legend>
      <div className="form-actions">
        {routineIds.filter(routine => routine !== invitation?.routine).map(routine => <button key={routine} className="secondary-button" value={'approach-' + routine} >{routines[routine].title}</button>)}
        {override && <button className="text-link" value="suggest">Use the suggestion</button>}
      </div>
    </fieldset>}

        {section === 'parent' && <>
          <p>{composed.parentNextStep}</p>
          {practice && <p>Thinking practice · {practice}</p>}
        </>}
        {section === 'knowledge' && invitation?.id !== 'teach' && <SubjectKnowledge eveningSky={composed.eveningSky}/>}
        {thinking && <section aria-label="Think together">
          {savedChildQuestion && <p><strong>Their last question</strong>{' '}{savedChildQuestion}</p>}
          <p>Use this if your child wants to keep thinking together. Give them time to answer or pass. If they ask for an explanation, you can share it straight away.</p>
          <label className="field"><span>Your child’s words or what happened (optional)</span>
            <textarea ref={responseRef} name="response" rows={3} value={responseText}
              onChange={event => setResponseText(event.target.value)}/>
          </label>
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
            }}>Close Think together</button>
          </div>
        </section>}
        {section === 'expression' && <button className="secondary-button" value="express">Try an expression invitation</button>}
        {section === 'family-resource' && <section aria-label="Our own activity">
          <p>Keep a private note about a resource or activity your family chose.</p>
          <label className="field"><span>Activity or resource title (optional)</span>
            <input maxLength={120} value={familyTitle} onChange={event => setFamilyTitle(event.target.value)}/>
          </label>
          <ExperienceFeedback note={resourceNotes[familyId] ?? ''} onNote={updateResourceNote}/>
        </section>}
        {section === 'active-resource' && focalResource && <section aria-label="Explore this resource">
          <ToolkitDetail resource={focalResource}/>
          <ResourceGuide resource={focalResource}/>
          <ExperienceFeedback note={resourceNotes[focalResource.id] ?? ''} onNote={updateResourceNote}/>
        </section>}
        {resourceKind && <section aria-label={toolkitLabels[resourceKind]}>
          {resourceIndex === null ? <button className="secondary-button" type="button"
            onClick={() => {setProjectRequested(resourceKind === 'project');setResourceIndex(0)}}>
            {resourceKind === 'project' && !composed.sustainedInterest ? 'Ask for a project idea' : 'Show a reviewed resource'}
          </button> : <>
            <h3 ref={detailRef} tabIndex={-1}>{resource?.title ?? 'No reviewed resource is available for this moment yet.'}</h3>
            {resource && <>
              <ToolkitDetail resource={resource}/>
              <ResourceGuide key={resource.id} resource={resource}/>
              <ExperienceFeedback key={'feedback-' + resource.id} note={resourceNotes[resource.id] ?? ''} onNote={updateResourceNote}/>
              {resource.kind !== 'project' && <>
                <label><input type="checkbox" checked={readyResource === resource.id}
                  onChange={event => setReadyResource(event.target.checked ? resource.id : '')}/>
                  {' '}We have what we need and want to try this together
                </label>
                <div className="form-actions"><button className="secondary-button" value={'tool-' + resource.id}
                  disabled={readyResource !== resource.id}>Use as our invitation</button></div>
              </>}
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
  </Form>
}

function App() {
  const [journal, setJournal] = useState(() => journalStore.read())
  const [{ route, legacy }, setNavigation] = useState(() => readNavigation(getRoute(), journal))
  const [filter, setFilter] = useState<Kind>('All')
  const [message, setMessage] = useState('')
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
  const [promptTitle, prompt] = prompts[(date.getDate() - 1) % prompts.length]
  const carrying = journal.questions
  useEffect(() => {
    function change() {
      const next = getRoute()
      try { setNavigation(readNavigation(next, journalStore.read())) }
      catch { setMessage('Journal storage needs recovery. Your data has been retained.') }
      if (next.startsWith('library/')) setFilter('All')
      main.current?.focus()
      window.scrollTo(0, 0)
    }
    function sync(event: StorageEvent) {
      if (event.key !== null && event.key !== 'learning-compass.journal.v1') return
      try { setJournal(journalStore.read()) }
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
    const updated = await journalStore.update(update)
    setJournal(updated)
    setFilter('All')
    setMessage(notice)
    location.hash = next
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
      const followUp = (finishing || addingFollowUp) && notes[6] ? makeQuestion(notes[6]) : undefined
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
  function saveInquiry(item: Inquiry, original?: Inquiry) {
    return commit(latest => {
      const records = latest.inquiries ?? []
      const previous = records.find(record => record.source.id === item.source.id && record.source.kind === item.source.kind)
      if (JSON.stringify(previous) !== JSON.stringify(original)) {
        throw new Error('This inquiry changed in another tab. Your words are still here. Copy what you want to keep, then reopen the entry.')
      }
      return { ...latest, inquiries:previous ? records.map(record => record.id === item.id ? item : record) : [item, ...records] }
    }, 'library/' + item.id, 'Moment saved.')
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
        <PageHeading label="Observe" title={observation ? 'Edit observation' : 'Make a field note'}>Put what you noticed into your own words.</PageHeading>
        {selected && !observation ? <p>That observation could not be found. <a className="text-link" href="#library">Open the journal</a></p>
          : <ObservationForm key={observation?.id ?? 'new'} entry={observation} save={entry => saveObservation(entry, Boolean(observation))}/>}
      </>}
      {section === 'wonder' && <>
        <PageHeading label="Wonder" title={question ? 'Edit question' : 'Keep a question'}>Write down a question in your child’s own words. You can come back to it anytime.</PageHeading>
        {selected && !question ? <p>That question could not be found. <a className="text-link" href="#library">Open the journal</a></p> :
          <Form key={question?.id ?? 'new'} action={question ? 'Save changes' : 'Save question'} attachments initialPhoto={question?.photo} save={(data, photo) => {
            const title = originalText(data,'title')
            if (!title.trim()) throw new Error('Write the question you want to keep.')
            if (question) {
              return commit(latest => ({
                ...latest,
                questions:latest.questions.map(item => item.id === question.id ? {...item, title, photo} : item),
                observations:latest.observations.map(item => item.id === question.observationId && item.question ? {...item, question:title} : item),
                explorations:latest.explorations.map(item => item.followUpQuestionId === question.id && item.notes[6]
                  ? {...item, notes:item.notes.map((note, index) => index === 6 ? title : note)} : item),
              }), 'library/' + question.id, 'Question updated.')
            } else {
              const newQuestion = { ...makeQuestion(title), photo }
              return commit(latest => ({...latest, questions:[newQuestion, ...latest.questions]}), 'library/' + newQuestion.id, 'Question saved.')
            }
          }}><Field name="title" label="What are we wondering?" placeholder="Why do some leaves have different shapes?" value={question?.title} required/></Form>}
        {!selected && <section className="collection"><h2>Our questions</h2>{questionRows(journal.questions)}</section>}
      </>}
      {section === 'explore' && <>
        <PageHeading label={editingExploration ? 'Edit exploration' : legacy ? 'Saved exploration' : 'Explore'}
          title={legacy ? question!.title : inquiryWords ?? 'Follow a noticing or a question'}>
          {legacy ? 'Return to the notes you saved.' : source ? 'Try an invitation together, or stay with what you noticed.' : 'Choose something from your journal, or capture a new moment.'}
        </PageHeading>
        {legacy && question ? <ExplorationForm key={route} entry={legacy} editing={Boolean(editingExploration)}
          save={(original, notes, photo, resumeStep) => saveExploration(question, original, notes, photo, editingExploration ? undefined : resumeStep)}/>
        : source && inquiryWords ? <InquiryGuide key={route} source={source} words={inquiryWords} sourceContext={inquiryContext} entry={inquiry} save={saveInquiry}/>
        : selected ? <p>That entry could not be found. <a className="text-link" href="#library">Open the journal</a></p>
        : <>
          <div className="form-actions"><a className="button" href="#observe">Capture a noticing</a><a className="secondary-button" href="#wonder">Capture a wondering</a></div>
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
        <PageHeading label="Discovery library" title="Our field journal">Revisit the things you noticed, the questions you kept and what you found along the way.</PageHeading>
        <div className="journal-backup">
          <p>This journal is stored in this browser on this device. Download a copy of your notes and images. This version cannot restore a journal from that file.</p>
          <button className="secondary-button" onClick={() => downloadJournal(journalStore.read())}>Download JSON backup</button>
        </div>
        <div className="filters" aria-label="Filter journal">{kinds.map(kind => <button key={kind} aria-pressed={filter === kind} onClick={() => {setFilter(kind); if (selected) location.hash = 'library'}}>{kind}</button>)}</div>
        <section className="timeline" aria-label="Journal entries">
          {entries.filter(entry => filter === 'All' || (filter === 'Photos & drawings' ? entry.photo || ('hasPhotos' in entry && entry.hasPhotos) : entry.kind === filter)).map(entry => <details id={'entry-' + entry.id} key={entry.id + (entry.id === selected ? '-selected' : '')} open={entry.id === selected || undefined}><summary><span className="eyebrow">{entry.label} · {readable(entry.date)}</span><strong>{entry.title}</strong><ChevronRight size={19}/></summary><div className="entry-detail">{entry.detail}{entry.photo && <img className="entry-photo" src={entry.photo} alt={'Journal attachment for ' + entry.title}/>}
            {entry.editHref && <div className="entry-actions"><a className="text-link" href={entry.editHref}>Edit {entry.kind === 'Discoveries' ? 'exploration' : entry.label.toLowerCase()}</a></div>}
          </div></details>)}
          {filter === 'Photos & drawings' && !entries.some(entry => entry.photo || ('hasPhotos' in entry && entry.hasPhotos)) && <p>Photos and pictures of drawings you attach to entries will appear here.</p>}
        </section>
      </>}
      {!routes.some(([id]) => id === section) && <PageHeading label="Field journal" title="Page not found"><a href="#today">Return to Today</a></PageHeading>}
    </main>
    <footer><div><Compass size={18}/> Learning Compass</div><span>Your journal entries are saved in this browser.</span></footer>
  </>
}

const root=createRoot(document.getElementById('root')!)
try {journalStore.read();root.render(<App/>)} catch {root.render(<main role="alert"><h1>Journal needs recovery</h1><p>Your stored data has not been overwritten. Please keep this browser's storage intact and seek technical help before continuing.</p><button onClick={()=>{const raw=journalStore.exportRaw();if(raw===null)return;const url=URL.createObjectURL(new Blob([raw],{type:'application/octet-stream'}));const a=document.createElement('a');a.href=url;a.download='journal-recovery.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}}>Export private recovery copy</button><p>Keep this file private; it may contain family observations and images.</p></main>)}
