import {useState} from 'react'
import {saveEncounter,correctCaption,removeEvent} from './living-timeline-actions'
import type {SavedRecord} from './living-timeline-actions'
import {LivingTimelineView} from './living-timeline-view'
import {livingTimeline} from './living-timeline'
import type {Event} from './living-timeline'

// Isolated development fixture; never mount in the parent production navigation.
const events:Event[]=[
 {id:'fixture-a',revision:'1',title:'Example ancient event',domain:'History',location:'Example region',source:'Synthetic fixture — not a historical source',start:-100,end:-90,label:'Illustrative date range',precision:'range',reviewed:true},
 {id:'fixture-b',revision:'1',title:'Example scientific discovery',domain:'Science',location:'Example region',source:'Synthetic fixture — not a historical source',start:1900,end:null,label:'Illustrative year',precision:'year',reviewed:true},
 {id:'fixture-hidden',revision:'1',title:'Unencountered fixture',domain:'Science',source:'Synthetic fixture',start:2000,end:null,label:'Illustrative year',precision:'year',reviewed:true}
]
export function LivingTimelinePreview(){
 const scope='preview-only'
 const [records,setRecords]=useState<SavedRecord[]>(()=>events.slice(0,2).map(e=>({scope,eventId:e.id,revision:e.revision,encounterId:'fixture-'+e.id,confirmed:true,saved:true})))
 const [confirmed,setConfirmed]=useState(false)
 const [caption,setCaption]=useState('')
 const visible=livingTimeline(scope,events,records)
 const candidate=events[0]
 return <div className="quiet-workspace"><p role="note">Development preview — fictional records only. Nothing is saved.</p>
 <LivingTimelineView events={visible}/>
 <details><summary>Manage encounters</summary><section aria-label="Preview record controls"><h2>Practice recording an encounter</h2>
 <p>Fictional encounter: {candidate.title}</p>
 <label><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> We actually encountered this event</label>
 <button type="button" disabled={!confirmed||visible.some(e=>e.id===candidate.id)} onClick={()=>{setRecords(r=>saveEncounter(r,scope,candidate,'fixture-'+candidate.id,confirmed,true));setConfirmed(false)}}>Save encountered event</button>
 {visible.map(e=><div key={e.id}><h3>{e.title} — record controls</h3><p>{records.find(r=>r.eventId===e.id)?.caption}</p><button type="button" onClick={()=>{setRecords(r=>removeEvent(r,scope,e.id));setConfirmed(false)}}>Remove {e.title}</button></div>)}
 {visible.some(e=>e.id===candidate.id)&&<div><label>Personal note <input value={caption} maxLength={500} onChange={e=>setCaption(e.target.value)}/></label><button type="button" onClick={()=>setRecords(r=>correctCaption(r,scope,candidate.id,caption))}>Save personal note</button></div>}
 </section></details></div>
}
