import './quiet-workspace.css'
import {useRef,useState} from 'react'
import type {ReactNode} from 'react'
import type {Event} from './living-timeline'

// Receives only already eligible events from an authorized parent context.
// Not mounted in production until profile/privacy gates pass.
export function LivingTimelineView({events,encounterDetails}:{events:readonly Event[];encounterDetails?:(event:Event)=>ReactNode}) {
 const [domain,setDomain]=useState('')
 const [place,setPlace]=useState('')
 const [note,setNote]=useState(true)
 const heading=useRef<HTMLHeadingElement>(null)
 const domains=[...new Set(events.map(e=>e.domain))].sort()
 const places=[...new Set(events.flatMap(e=>e.location?[e.location]:[]))].sort()
 const visible=events.filter(e=>(!domain||e.domain===domain)&&(!place||e.location===place))
 return <section className="quiet-workspace" aria-label="Living Timeline">
  <h2 ref={heading} tabIndex={-1}>My Living Timeline</h2>
  <p>Our discoveries across time.</p>
  {note&&<aside aria-label="Make time your own"><details><summary>Make time your own</summary><p>You can create your own timeline in a notebook, draw it, paint it, make a paper scroll or invent another way. There is no one right way to remember and connect your discoveries. Nothing needs to be uploaded.</p><button type="button" onClick={()=>{setNote(false);heading.current?.focus()}}>Dismiss note</button></details></aside>}
  {events.length>0&&<details><summary>Filter discoveries</summary><div><label>Subject <select value={domain} onChange={e=>setDomain(e.target.value)}><option value="">All subjects</option>{domains.map(d=><option key={d}>{d}</option>)}</select></label><label>Place <select value={place} onChange={e=>setPlace(e.target.value)}><option value="">All places</option>{places.map(p=><option key={p}>{p}</option>)}</select></label></div></details>}
  <p role="status">{visible.length===0?'No recorded encounters in this view.':`${visible.length} recorded ${visible.length===1?'encounter':'encounters'} in this view.`}</p>
  <ol>{visible.map(e=><li key={e.id}><article><h3>{e.title}</h3><p>{e.precision==='unknown'?'Date unknown — ':''}{e.label}{e.precision==='approximate'?' (approximate)':e.precision==='range'?' (date range)':''}</p><p>{e.domain}{e.location?' · '+e.location:''}</p><details><summary>Source</summary><p>{e.source}</p></details>{encounterDetails?.(e)}</article></li>)}</ol>
 </section>
}
