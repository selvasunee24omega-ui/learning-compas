import {createContext,useContext,useEffect,useRef,useState} from 'react'
import type {FormEvent,ReactNode} from 'react'
import {ageBands,educationalCoverage} from './family-development'
import {LivingTimelineView} from './living-timeline-view'
import type {Journal} from './journal'
import type {LocalJournal,LocalProfile,LocalSelection,LocalState} from './family-local-contract'

const googleSignIn=Boolean(document.querySelector('meta[name=llc-google][content=on]'))
const childContext=createContext<LocalSelection|null>(null)
export const useLocalChild=()=>useContext(childContext)
export type ScopedJournal={
 read:()=>Journal
 update:(change:(journal:Journal)=>Journal)=>Promise<Journal>
 exportJournal:()=>Promise<Journal>
 erase:()=>Promise<void>
 active:()=>boolean
}
class RequestError extends Error {
 constructor(readonly status:number,message:string){super(message)}
}
async function api<T=unknown>(route:string,body?:object,signal?:AbortSignal):Promise<T> {
 const response=await fetch('/family-api/'+route,{
  credentials:'same-origin',cache:'no-store',signal,
  ...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})
 })
 const result=await response.json()
 if(!response.ok)throw new RequestError(response.status,result.error)
 return result
}
function profileValues(form:HTMLFormElement){
 const values=new FormData(form)
 return {nickname:values.get('nickname'),band:values.get('band')}
}
function ProfileFields({profile}:{profile?:LocalProfile}){
 return <>
  <label className="field"><span>Nickname</span><input name="nickname" defaultValue={profile?.nickname} required maxLength={40}/></label>
  <label className="field"><span>Developmental context</span><select name="band" defaultValue={profile?.band??'unknown'}>
   {ageBands.map(band=><option key={band} value={band}>{band==='unknown'?'Leave unspecified':band+' years'}</option>)}
  </select></label>
 </>
}
type Pane='family'|'journal'|'timeline'
export function LocalFamily({renderWorkspace}:{renderWorkspace:(store:ScopedJournal)=>ReactNode}) {
 const [state,setState]=useState<LocalState|null>()
 const [pane,setPane]=useState<Pane>('family')
 const [workspace,setWorkspace]=useState<{selection:LocalSelection;data:LocalJournal;store:ScopedJournal}>()
 const [message,setMessage]=useState('')
 const [busy,setBusy]=useState(false)
 const [deleting,setDeleting]=useState('')
 const pending=useRef(false)
 const stateVersion=useRef(0)
 const mounted=useRef<AbortController|null>(null)
 const privacyState=useRef<string|undefined>(undefined)
 const channel=useRef<BroadcastChannel|null>(null)
 const main=useRef<HTMLElement>(null)
 function clear(){
  mounted.current?.abort()
  mounted.current=null
  setWorkspace(undefined)
  setPane('family')
  setDeleting('')
  if(location.hash)history.replaceState(null,'',location.pathname)
 }
 async function readState(){
  try{return await api<LocalState>('state')}
  catch(error){if(error instanceof RequestError&&error.status===401)return null;throw error}
 }
 function reconcile(next:LocalState|null){
  const token=next?.selected?.context
  if(privacyState.current!==token)clear()
  privacyState.current=token
  setState(next)
 }
 async function open(selection:LocalSelection){
  mounted.current?.abort()
  const controller=new AbortController()
  mounted.current=controller
  const send=<T,>(route:string,data:object={})=>api<T>(route,{...data,context:selection.context},controller.signal)
  let current=await send<LocalJournal>('journal')
  if(controller.signal.aborted)return
  const store:ScopedJournal={
   active:()=>!controller.signal.aborted,
   read:()=>current.journal,
   async update(change){
    const latest=current
    const journal=change(latest.journal)
    await send('write',{revision:latest.revision+1,journal})
    current={...latest,journal,revision:latest.revision+1}
    return journal
   },
   async exportJournal(){return (await send<LocalJournal>('export')).journal},
   async erase(){
    await send('erase')
    clear()
    await refresh(true)
    setMessage('Saved child records deleted.')
   }
  }
  setWorkspace({selection,data:current,store})
  setPane('journal')
 }
 useEffect(()=>{
  let alive=true
  let syncing=false
  const sync=async()=>{
   if(pending.current||syncing)return
   syncing=true
   const version=stateVersion.current
   try{const next=await readState();if(alive&&!pending.current&&version===stateVersion.current)reconcile(next)}
   catch{if(alive&&!pending.current){clear();setMessage('The local service is unavailable.')}}
   finally{syncing=false}
  }
  const crossTab=new BroadcastChannel('llc-family-context')
  channel.current=crossTab
  crossTab.onmessage=()=>{++stateVersion.current;clear();setState(undefined);void sync()}
  const hidden=()=>{if(document.visibilityState==='hidden')clear();else void sync()}
  const resume=(event:PageTransitionEvent)=>{if(event.persisted){clear();void sync()}}
  window.addEventListener('pageshow',resume)
  document.addEventListener('visibilitychange',hidden)
  const timer=window.setInterval(()=>void sync(),2000)
  void sync()
  return ()=>{alive=false;clearInterval(timer);crossTab.close();window.removeEventListener('pageshow',resume);document.removeEventListener('visibilitychange',hidden);mounted.current?.abort()}
 },[])
 useEffect(()=>{main.current?.focus()},[pane])
 async function action(run:()=>Promise<void>,invalidate=false){
  if(pending.current)return
  pending.current=true
  ++stateVersion.current
  setBusy(true);setMessage('')
  if(invalidate)clear()
  try{await run()}
  catch(error){setMessage(error instanceof Error?error.message:'Could not complete this request.')}
  finally{pending.current=false;setBusy(false)}
 }
 async function refresh(notify=false){reconcile(await readState());if(notify)channel.current?.postMessage('changed')}
 function submit(event:FormEvent<HTMLFormElement>,save:(form:HTMLFormElement)=>Promise<void>){
  event.preventDefault()
  const form=event.currentTarget
  void action(()=>save(form))
 }
 const profile=state?.profiles.find(item=>item.id===workspace?.selection.id)
 return <>
  <header className="site-header"><div className="header-inner">
   <strong>Living Learning Compass</strong>
   {state&&<nav className="family-nav" aria-label="Family workspace">
    <button type="button" onClick={()=>void action(async()=>{await api('unselect',{});await refresh(true)},true)}>Our family</button>
    {workspace&&<><button type="button" aria-current={pane==='journal'?'page':undefined} onClick={()=>setPane('journal')}>Learning space</button>
      <button type="button" aria-current={pane==='timeline'?'page':undefined} onClick={()=>void action(async()=>{
       const latest=await api<LocalJournal>('journal',{context:workspace.selection.context},mounted.current?.signal)
       if(!workspace.store.active())return
       setWorkspace({...workspace,data:latest});setPane('timeline')
      })}>Living Timeline</button></>}
    <button type="button" disabled={busy} onClick={()=>void action(async()=>{try{await api('logout',{});privacyState.current=undefined;setState(null)}finally{channel.current?.postMessage('changed')}},true)}>Sign out</button>
   </nav>}
  </div></header>
  {message&&<p role="alert" className="family-status">{message}</p>}
  {workspace&&profile&&pane==='journal'?<childContext.Provider value={workspace.selection}>
   <div key={workspace.selection.context}><p className="family-status">Learning space for {profile.nickname}</p>{renderWorkspace(workspace.store)}</div>
  </childContext.Provider>:<main ref={main} tabIndex={-1} className="family-main">
   {workspace&&profile&&pane==='timeline'?<section key={workspace.selection.context}>
    <h1>Living Timeline · {profile.nickname}</h1>
    <LivingTimelineView events={workspace.data.timeline.map(entry=>entry.event)} encounterDetails={event=>{
     const entry=workspace.data.timeline.find(item=>item.event.id===event.id)
     return entry&&<><p>Encounter recorded on {entry.learnedOn}</p>
      <a className="text-link" href={'#library/'+entry.encounterId} onClick={()=>setPane('journal')}>Revisit the journal observation</a></>
    }}/>
    {workspace.data.timeline.length>0&&<details><summary>Manage saved encounters</summary>
     {workspace.data.timeline.map(entry=><form key={entry.event.id} className="journal-form" onSubmit={event=>submit(event,async form=>{
      const caption=new FormData(form).get('caption')
      await api('timeline-caption',{context:workspace.selection.context,eventId:entry.event.id,caption})
      const data=await api<LocalJournal>('journal',{context:workspace.selection.context})
      if(workspace.store.active())setWorkspace({...workspace,data})
     })}>
      <h2>{entry.event.title}</h2>
      <label className="field"><span>Personal note</span><input name="caption" defaultValue={entry.caption} maxLength={500}/></label>
      <button className="secondary-button" disabled={busy}>Save personal note</button>
      <button type="button" disabled={busy} onClick={()=>void action(async()=>{
       await api('timeline-remove',{context:workspace.selection.context,eventId:entry.event.id})
       const data=await api<LocalJournal>('journal',{context:workspace.selection.context})
       if(workspace.store.active())setWorkspace({...workspace,data})
      })}>Remove {entry.event.title}</button>
     </form>)}
    </details>}
    {workspace.data.syntheticEvent&&workspace.data.journal.observations.length>0&&<details><summary>Record a synthetic practice encounter</summary>
     <form className="journal-form" onSubmit={event=>submit(event,async form=>{
      const values=new FormData(form)
      await api('timeline-save',{context:workspace.selection.context,eventId:workspace.data.syntheticEvent?.id,encounterId:values.get('encounter'),confirmed:values.get('actual')==='on'})
      const data=await api<LocalJournal>('journal',{context:workspace.selection.context})
      if(workspace.store.active())setWorkspace({...workspace,data})
     })}>
      <p>{workspace.data.syntheticEvent.title}</p>
      <label className="field"><span>Learning encounter</span><select name="encounter">{workspace.data.journal.observations.map(item=><option value={item.id} key={item.id}>{item.title}</option>)}</select></label>
      <label><input name="actual" type="checkbox" required/> We actually encountered this fictional event in our practice story.</label>
      <button className="secondary-button" disabled={busy}>Save encountered event</button>
     </form>
    </details>}
   </section>: state===undefined?<p role="status">Checking your local session…</p>:state===null?
    <section aria-labelledby="signin"><h1 id="signin">Parent sign-in</h1>
     {googleSignIn&&<><a className="button google-button" href="/auth/google">Continue with Google</a>
      {new URLSearchParams(location.search).get('signin')==='google-failed'&&<p role="alert">Google sign-in did not complete. Please try again.</p>}
      <p className="step-hint">One Google account holds your family. Add each child inside it.</p>
      <p className="or-line">or</p></>}
     <p>Local founder preview. Use a synthetic account.</p>
     <form className="journal-form" onSubmit={event=>submit(event,async form=>{
      const values=new FormData(form)
      await api('login',{email:values.get('email'),password:values.get('password')})
      form.reset();await refresh(true)
     })}>
      <label className="field"><span>Email</span><input name="email" type="email" autoComplete="username" required/></label>
      <label className="field"><span>Password</span><input name="password" type="password" autoComplete="current-password" required/></label>
      <button className="button" disabled={busy}>Sign in</button>
     </form>{!googleSignIn&&<p>Google sign-in is off until a Google OAuth client is configured.</p>}
    </section>:<section><h1>Our family</h1><p>Choose a child before opening their learning space.</p>
     {state.profiles.map(item=><article className="family-profile" key={item.id}>
      <h2>{item.nickname}</h2>
      <p>{educationalCoverage(item.band)==='mvp-scope'?'Pilot coverage ages 6–9':'Educational coverage outside the verified pilot band'}</p>
      {item.consent?<button className="button" disabled={busy} onClick={()=>void action(async()=>{
       await api('select',{id:item.id});const next=await readState();reconcile(next)
       channel.current?.postMessage('changed');if(next?.selected)await open(next.selected)
      },true)}>Open {item.nickname}’s learning space</button>:<p>Learning records are closed until you give permission.</p>}
      <details><summary>Profile and privacy</summary>
       <form className="journal-form" onSubmit={event=>submit(event,async form=>{await api('profile-edit',{id:item.id,...profileValues(form)});await refresh(true)})}>
        <ProfileFields profile={item}/><button className="secondary-button" disabled={busy}>Save profile</button>
       </form>
       <p>Permission covers saving and revisiting this child’s learning records. You can withdraw it or delete the records.</p>
       <button type="button" disabled={busy} onClick={()=>void action(async()=>{await api('consent',{id:item.id,active:!item.consent});await refresh(true)},true)}>{item.consent?'Withdraw permission':'Allow learning records'}</button>
       {deleting===item.id?<div role="group" aria-label="Confirm child record deletion">
        <p>Delete this child’s saved journal and Timeline records permanently?</p>
        <button type="button" disabled={busy} onClick={()=>void action(async()=>{await api('erase-child',{id:item.id});await refresh(true);setMessage('Saved child records deleted.')},true)}>Confirm deletion</button>
        <button type="button" onClick={()=>setDeleting('')}>Cancel</button>
       </div>:<button type="button" onClick={()=>setDeleting(item.id)}>Delete saved records</button>}
       {item.consent&&<button type="button" disabled={busy} onClick={()=>void action(async()=>{
        await api('select',{id:item.id});const next=await readState();reconcile(next);channel.current?.postMessage('changed')
        if(!next?.selected)return
        const record=await api<LocalJournal>('export',{context:next.selected.context})
        const blob=new Blob([JSON.stringify({version:1,journal:record.journal,livingTimeline:record.timeline},null,2)],{type:'application/json'})
        const url=URL.createObjectURL(blob)
        const a=document.createElement('a');a.href=url;a.download='learning-compass-child-export.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
       },true)}>Export this child’s records</button>}
      </details>
     </article>)}
     <details><summary>Add a child</summary><form className="journal-form" onSubmit={event=>submit(event,async form=>{
      await api('profiles',profileValues(form));form.reset();await refresh(true)
     })}><ProfileFields/><button className="button" disabled={busy}>Add child</button></form></details>
     <p>Old browser journals are kept separate. No migration is enabled in this preview.</p>
    </section>}
  </main>}
 </>
}
