import './quiet-workspace.css'
import {useState} from 'react'
import type {AgeBand} from './inquiry'
type Profile={id:string;name:string;band:AgeBand}
const initial:Profile[]=[{id:'fixture-a',name:'Child A',band:'3-6'},{id:'fixture-b',name:'Child B',band:'6-9'},{id:'fixture-c',name:'Child C',band:'9-12'}]
const bands:AgeBand[]=['unknown','0-3','3-6','6-9','9-12','12-15','15-18']
// Synthetic presentation only; no private journal retrieval.
function RecallPreview({profile}:{profile:Profile}){
 const [selected,setSelected]=useState(false)
 if(profile.band!=='6-9')return null
 return <details onToggle={e=>{if(!e.currentTarget.open)setSelected(false)}}><summary>Revisit an earlier wonder</summary><p>Fictional example</p><p>Why does the Sun shine?</p><button type="button" onClick={()=>setSelected(true)}>Revisit together</button>{selected&&<p role="status">Earlier wonder selected for this preview.</p>}</details>
}
function ChildWorkspace({profile}:{profile:Profile}){
 const [draft,setDraft]=useState('')
 return <section aria-label="Selected child workspace"><h3>{profile.name}</h3><p>Developmental band: {profile.band}</p><p>{profile.band==='6-9'?'MVP educational coverage':'Educational coverage not yet validated for this band'}</p><label>Fictional inquiry draft <input value={draft} onChange={e=>setDraft(e.target.value)}/></label><RecallPreview profile={profile}/></section>
}
// Synthetic only: no authentication, storage, real child records or production mounting.
export function FamilyProfilePreview(){
 const [profiles,setProfiles]=useState(initial)
 const [selected,setSelected]=useState(initial[0].id)
 const [generation,setGeneration]=useState(0)
 const [band,setBand]=useState<AgeBand>('unknown')
 const active=profiles.find(p=>p.id===selected)!
 function select(id:string){if(id!==selected){setSelected(id);setGeneration(g=>g+1)}}
 return <section className="quiet-workspace" aria-label="Family profile preview"><h2>Our family</h2><p role="note">Fictional development preview. Nothing is stored. Switching clears this temporary draft.</p><label>Choose child <select value={selected} onChange={e=>select(e.target.value)}>{profiles.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><p role="status">Viewing {active.name}</p><ChildWorkspace key={active.id+':'+generation} profile={active}/><details><summary>Add a child</summary><fieldset><legend>Fictional profile</legend><label htmlFor="fixture-development-band">Developmental band</label><select id="fixture-development-band" value={band} onChange={e=>setBand(e.target.value as AgeBand)}>{bands.map(b=><option key={b}>{b}</option>)}</select><button type="button" onClick={()=>{const id=crypto.randomUUID();setProfiles(p=>[...p,{id,name:'Child '+(p.length+1),band}]);select(id)}}>Add fictional child</button></fieldset></details></section>
}
