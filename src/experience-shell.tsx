import { useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { practices } from './thinking-practices'
import type { Resource } from './pedagogy'

const panels = ['Guide me','Words','Explore','For you','Learning connections','Remember','Follow a new wonder'] as const
type Panel = typeof panels[number]

export function ExperienceShell({resource, alternatives, collections, onOpen, restoring, feedback, wonder, knowledge, contextPrompt, guide, children}:{
  resource:Resource
  alternatives:readonly Resource[]
  collections:ReactNode
  restoring?:string
  onOpen:(id:string)=>void
  feedback:ReactNode
  wonder:ReactNode
  knowledge:ReactNode
  contextPrompt?:string
  guide:ReactNode
  children:ReactNode
}) {
  const [panel,setPanel] = useState<Panel | undefined>(restoring ? 'Explore' : undefined)
  const [phase,setPhase] = useState<'before'|'during'|'after'>('during')
  const trigger = useRef<HTMLButtonElement>(null)
  const exploreButton = useRef<HTMLButtonElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const [pathway,setPathway] = useState('')
  const guidance = resource.detail?.guidance
  const curriculum = resource.detail?.curriculum?.find(item => item.pathway === pathway)
  const next = resource.detail?.nextIds?.flatMap(id => alternatives.filter(item => item.id === id)) ?? []
  const books = [resource,...alternatives].filter(item => item.detail?.livingBook)
  useLayoutEffect(() => { if (panel && !(restoring && panel === 'Explore')) title.current?.focus() },[panel])

  function close() {
    setPanel(undefined)
    requestAnimationFrame(() => (trigger.current ?? exploreButton.current)?.focus({preventScroll:true}))
  }

  return <section aria-label="Experience toolkit" className="experience-shell"
    onKeyDown={event => {if (event.key === 'Escape' && panel) {event.stopPropagation();close()}}}>
    <p>{resource.instruction}</p>
    <p className="step-hint"><strong>Safety</strong> {resource.detail?.safety}</p>
    <div className="form-actions toolkit-options" aria-label="Experience options">
      {panels.map(label => <button key={label} id={label === 'Follow a new wonder' ? 'experience-wonder-action' : undefined} ref={label === 'Explore' ? exploreButton : undefined} type="button"
        className="text-link" aria-expanded={panel === label} aria-controls="experience-panel"
        onClick={event => {
          trigger.current = event.currentTarget
          if (panel === label) {close();return}
          setPanel(label)
        }}>{label}</button>)}
    </div>
    <div id="experience-panel" hidden={!panel}>
      {panel && <section aria-labelledby="experience-panel-title" className="experience-panel">
        <h4 id="experience-panel-title" ref={title} tabIndex={-1}>{panel}</h4>
        {panel === 'Guide me' && <>
          {guidance?.practice && <p className="step-hint">{practices[guidance.practice]}</p>}
          {contextPrompt ? <p>{contextPrompt}</p> : guidance ? <>
            <label className="field"><span>Where are you now?</span>
              <select value={phase} onChange={event => setPhase(event.target.value as typeof phase)}>
                <option value="before">Getting ready</option>
                <option value="during">Exploring together</option>
                <option value="after">Looking back</option>
              </select>
            </label>
            <p aria-live="polite">{guidance[phase]}</p>
          </> : <p>{resource.detail?.facilitation}</p>}
          {guide}
        </>}
        {panel === 'Words' && (guidance?.vocabulary?.length
          ? <><p className="step-hint">Words for your conversation. Use them naturally when relevant; no need to teach or test them.</p><dl>{guidance.vocabulary.map(({word,meaning,example}) => <div key={word}>
            <dt>{word}</dt><dd>{meaning} <em>{example}</em></dd>
          </div>)}</dl></>
          : <p>Leave room for the words your child already uses.</p>)}
        {panel === 'Explore' && <>
          {(guidance?.deeper ?? resource.detail?.followUp) && <p>{guidance?.deeper ?? resource.detail?.followUp}</p>}
          {next.length > 0 && <ul>{next.map(item => <li key={item.id}>
            <button type="button" className="text-link" data-experience={item.id} onClick={() => onOpen(item.id)}>{item.title}</button>
          </li>)}</ul>}
          {collections}
          <details name="experience-exploration" open={restoring && books.some(book => book.id === restoring) && !next.some(item => item.id === restoring) ? true : undefined}><summary>Living books</summary>
            {books.length ? <ul>{books.map(item => <li key={item.id}><button type="button" className="text-link"
              data-experience={item.id} disabled={item.id === resource.id} onClick={() => onOpen(item.id)}>{item.title}</button></li>)}</ul>
              : <p>A reviewed living book is still needed for this collection.</p>}
          </details>
        </>}
        {panel === 'For you' && <>
          <dl><dt>Time</dt><dd>About {resource.detail?.minutes} minutes{resource.kind === 'project' && ' per session'}</dd>
            <dt>Materials</dt><dd>{resource.detail?.materials.join(', ') || 'No extra materials'}</dd>
            <dt>Source</dt><dd>{resource.source}</dd></dl>
          {knowledge}
        </>}
        {panel === 'Learning connections' && <>
          {resource.detail?.connections?.length
            ? <ul>{resource.detail.connections.map(connection => <li key={connection}>{connection}</li>)}</ul>
            : <p>There are no reviewed learning connections for this experience yet.</p>}
          {resource.detail?.curriculum?.length ? <>
            <label className="field"><span>Curriculum pathway (optional)</span>
              <select value={pathway} onChange={event => setPathway(event.target.value)}>
                <option value="">Choose a pathway</option>
                {resource.detail.curriculum.map(item => <option key={item.pathway}>{item.pathway}</option>)}
              </select>
            </label>
            {curriculum && <div aria-live="polite"><p>{curriculum.connection}</p>
              <p className="step-hint">{curriculum.source}</p></div>}
          </> : null}
        </>}
        {panel === 'Remember' && feedback}
        {panel === 'Follow a new wonder' && wonder}
        <button type="button" className="text-link" onClick={close}>Close panel</button>
      </section>}
    </div>
    {resource.href && <p><a href={resource.href} target="_blank" rel="noreferrer">Open resource (new tab)</a></p>}
    {!panel && children}
  </section>
}
