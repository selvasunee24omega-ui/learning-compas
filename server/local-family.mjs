import {livingTimeline} from '../.inquiry-test/living-timeline.js'
import {createServer} from 'node:http'
import {randomBytes,randomUUID,createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import pg from 'pg'
import {createIdentityAdapter} from '../.inquiry-test/family-identity-adapter.js'
import {createFamilyApi} from '../.inquiry-test/family-api.js'
import {localProviderIdentity} from '../.inquiry-test/local-provider-identity.js'
import {familyStore,journalId,timelineId,syntheticEvent,emptyJournal} from './family-store.mjs'

const port=Number(process.env.LLC_PORT||4320)
const origin='http://127.0.0.1:'+port
const authOrigin=process.env.LLC_LOCAL_AUTH_ORIGIN
const dbUrl=new URL(process.env.LLC_DATABASE_URL)
if(!authOrigin||!['127.0.0.1','localhost'].includes(dbUrl.hostname)||dbUrl.protocol!=='postgresql:')throw Error('Local services required')
const pool=new pg.Pool({connectionString:dbUrl.toString(),max:8,statement_timeout:5000})
const {rows:[role]}=await pool.query(`SELECT current_user AS name, rolsuper, rolbypassrls,
 pg_has_role(current_user,'llc_local_runtime','MEMBER') AS runtime
 FROM pg_roles WHERE rolname=current_user`)
if(!role?.runtime||role.rolsuper||role.rolbypassrls)throw Error('A restricted runtime database login is required')
const store=familyStore(pool)
const provider=localProviderIdentity(authOrigin,process.env.LLC_LOCAL_PUBLIC_KEY||'local-direct-auth',async(url,options)=>
 fetch(process.env.LLC_AUTH_DIRECT==='1'?String(url).replace('/auth/v1/','/'):url,options))
const verifiedSubject=async token=>{
  const user=await provider.verifyWithProvider(token)
  if(!user)return null
  // The provider has already verified the signature. Check this deployment's audience and issuer.
  try {
   const claims=JSON.parse(Buffer.from(token.split('.')[1],'base64url').toString())
   const issuer=process.env.LLC_AUTH_DIRECT==='1'?new URL(authOrigin).origin:provider.issuer
   return claims.sub===user.subject&&claims.iss===issuer&&claims.aud==='authenticated'&&claims.exp>Date.now()/1000?user:null
  } catch {return null}
}
const verify=createIdentityAdapter({...provider,verifyWithProvider:verifiedSubject,findActiveAccount:store.findActiveAccount},provider.issuer)
// Google sign-in (authorization code with PKCE through the auth provider). Off unless the start script
// was given a Google OAuth client; the button only shows when it is on.
const google=process.env.LLC_GOOGLE_SIGNIN==='1'
const pendingCookie='llc_google_pending'
const pending=new Map()
function startSession(res,identity,token,previousId){
 if(previousId)sessions.delete(previousId)
 const key=randomBytes(32).toString('hex')
 sessions.set(key,{token,accountId:identity.accountId,expires:Date.now()+lifetime*1000,tail:Promise.resolve()})
 return withCookie(key,lifetime)
}

const cookie='llc_local_session'
const sessions=new Map()
const lifetime=Math.min(3600,Number(process.env.LLC_SESSION_SECONDS)||1800)
const expiry=setInterval(()=>{for(const [id,s] of sessions)if(s.expires<=Date.now())sessions.delete(id)},30000)
expiry.unref()
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
const withCookie=(id,maxAge)=>`${cookie}=${id}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}`
const authUrl=(path)=>new URL((process.env.LLC_AUTH_DIRECT==='1'?'/':'/auth/v1/')+path,authOrigin)
const authHeaders={apikey:process.env.LLC_LOCAL_PUBLIC_KEY||'local-direct-auth','Content-Type':'application/json'}
const appRoot=new URL('../dist/',import.meta.url)
const mime={'.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'}
const fail=(status,message)=>Object.assign(new Error(message),{status})
let loginWindow=0
let loginAttempts=0

async function jsonBody(req) {
 if(!req.headers['content-type']?.startsWith('application/json'))throw fail(415,'Expected JSON')
 let length=0
 const chunks=[]
 for await(const chunk of req){
  length+=chunk.length
  if(length>1_100_000)throw fail(413,'Request too large')
  chunks.push(chunk)
 }
 try {
  const data=JSON.parse(Buffer.concat(chunks).toString())
  if(!data||typeof data!=='object'||Array.isArray(data))throw Error()
  return data
 }catch{throw fail(400,'Invalid request')}
}

async function api(req,res,path) {
 const post=req.method==='POST'
 if(req.method!=='GET'&&!post)throw fail(405,'Method unavailable')
 if(post&&req.headers.origin!==origin)throw fail(403,'Origin denied')
 const headers=req.headers.cookie||''
 const id=headers.split(';').map(v=>v.trim()).find(v=>v.startsWith(cookie+'='))?.slice(cookie.length+1)
 const previous=id&&sessions.get(id)
 if(path==='/login'&&post){
  if(Date.now()>=loginWindow){loginWindow=Date.now()+60_000;loginAttempts=0}
  if(++loginAttempts>20)throw fail(429,'Please wait before trying again')
  const {email,password}=await jsonBody(req)
  if(typeof email!=='string'||!/^[-+.\w]+@example\.test$/i.test(email)||typeof password!=='string'||password.length>128)throw fail(400,'Use a synthetic account')
  const response=await fetch(authUrl('token?grant_type=password'),{method:'POST',headers:authHeaders,body:JSON.stringify({email,password}),redirect:'error',signal:AbortSignal.timeout(5000)})
  const token=response.ok?(await response.json()).access_token:null
  const identity=await verify(token)
  if(!identity)throw fail(401,'Sign-in failed')
  res.setHeader('Set-Cookie',startSession(res,identity,token,id))
  return {signedIn:true}
 }
 if(path==='/logout'&&post){
  if(id)sessions.delete(id)
  if(previous)try {
   await fetch(authUrl('logout?scope=local'),{method:'POST',headers:{...authHeaders,Authorization:'Bearer '+previous.token},redirect:'error',signal:AbortSignal.timeout(3000)})
  }catch{/* Local session is already removed. */}
  res.setHeader('Set-Cookie',withCookie('',0))
  return {signedIn:false}
 }
 if(!previous)throw fail(401,'Sign in again')
 const wait=previous.tail
 let release
 previous.tail=new Promise(resolve=>{release=resolve})
 await wait
 try {
  const identity=previous.expires>Date.now()&&sessions.get(id)===previous?await verify(previous.token):null
  if(!identity||identity.accountId!==previous.accountId||sessions.get(id)!==previous){
   sessions.delete(id)
   throw fail(401,'Sign in again')
  }
  const account=identity.accountId
  if(path==='/state'&&!post){
   const profiles=await store.list(account)
   if(previous.selected)try {
    const current=await store.selection(account,previous.selected.id)
    if(current.consent_revision!==previous.selected.consent_revision||current.profile_revision!==previous.selected.profile_revision)previous.selected=undefined
   }catch(error){if(error.message!=='Access denied')throw error;previous.selected=undefined}
   return {profiles,selected:previous.selected&&{id:previous.selected.id,band:previous.selected.band,context:previous.selected.context}}
  }
  if(!post)throw fail(404,'Unavailable')
  const body=await jsonBody(req)
  if(path==='/profiles'){
   await store.create(account,body)
   return {}
  }
  if(path==='/unselect'){previous.selected=undefined;return {}}
  if(path==='/select'||path==='/consent'||path==='/profile-edit'||path==='/erase-child'){
   if(typeof body.id!=='string'||!uuid.test(body.id))throw fail(400,'Invalid profile')
   if(path==='/select'){
    const selected=await store.selection(account,body.id)
    previous.selected={...selected,context:randomUUID()}
   }else if(path==='/consent'){
    await store.consent(account,body.id,body.active)
    if(previous.selected?.id===body.id)previous.selected=undefined
   }else if(path==='/profile-edit'){
    await store.edit(account,body.id,body)
    if(previous.selected?.id===body.id)previous.selected=undefined
   }else {
    const selected=await store.selection(account,body.id,'delete')
    await store.executeAuthorized(identity,{scope:{familyId:selected.familyId,childId:selected.id},operation:'delete'},'learning',selected)
    if(previous.selected?.id===body.id)previous.selected=undefined
   }
   return {}
  }
  const selected=previous.selected
  if(!selected||selected.context!==body.context)throw fail(409,'Child selection changed')
  const scope={familyId:selected.familyId,childId:selected.id}
  const request=createFamilyApi({
   verify:async credential=>credential===id&&sessions.get(id)===previous?identity:null,
   executeAuthorized:(actor,command,purpose)=>store.executeAuthorized(actor,command,purpose,selected),
  })
  if(path==='/journal'||path==='/export'){
   const records=await request(id,scope,path==='/export'?'export':'read')
   const record=records.find(row=>row.kind==='journal')
   const journal=record?.payload??emptyJournal
   const references=records.find(row=>row.kind==='timeline')?.payload??[]
   const timeline=livingTimeline(scope.childId,syntheticEvent?[syntheticEvent]:[],references).flatMap(event=>{
    const reference=references.find(row=>row.eventId===event.id)
    const observation=journal.observations.find(item=>item.id===reference?.encounterId)
    return observation?[{event,encounterId:observation.id,learnedOn:observation.date,caption:reference.caption}]:[]
   })
   return {journal,revision:record?.revision??0,timeline,syntheticEvent}
  }
  if(['/timeline-save','/timeline-caption','/timeline-remove'].includes(path)){
   await request(id,scope,'write',{recordId:timelineId,revision:1,payload:{...body,action:path.slice(1)}})
   return {}
  }
  if(path==='/write'){
   await request(id,scope,'write',{recordId:journalId,revision:body.revision,payload:body.journal})
   return {}
  }
  if(path==='/erase'){
   await request(id,scope,'delete',{recordId:journalId,revision:1})
   previous.selected=undefined
   return {}
  }
  throw fail(404,'Unavailable')
 }finally{release()}
}

createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
 try{
  if(req.headers.host!=='127.0.0.1:'+port)throw fail(403,'Loopback host required')
  const url=new URL(req.url,origin)
  const path=url.pathname
  if(google&&req.method==='GET'&&path==='/auth/google'){
   // Step 1: remember a PKCE verifier and state in a short-lived Lax cookie, then hand over to the provider.
   for(const [k,v] of pending)if(v.expires<=Date.now())pending.delete(k)
   if(pending.size>200)throw fail(429,'Please wait before trying again')
   const key=randomBytes(24).toString('hex'),verifier=randomBytes(48).toString('base64url')
   pending.set(key,{verifier,expires:Date.now()+600_000})
   const target=authUrl('authorize')
   target.search=new URLSearchParams({provider:'google',redirect_to:origin+'/auth/callback?flow='+key,
    code_challenge:createHash('sha256').update(verifier).digest('base64url'),code_challenge_method:'s256'}).toString()
   res.statusCode=302
   res.setHeader('Set-Cookie',`${pendingCookie}=${key}; Path=/auth/; HttpOnly; SameSite=Lax; Max-Age=600`)
   res.setHeader('Location',target.toString())
   res.end()
   return
  }
  if(google&&req.method==='GET'&&path==='/auth/callback'){
   // Step 2: the flow key must match this browser's cookie; exchange the code once, verify the token,
   // and bind a first-time Google parent to a new family.
   const cookies=req.headers.cookie||''
   const key=cookies.split(';').map(v=>v.trim()).find(v=>v.startsWith(pendingCookie+'='))?.slice(pendingCookie.length+1)
   const flow=key&&key===url.searchParams.get('flow')?pending.get(key):undefined
   if(key)pending.delete(key)
   const code=url.searchParams.get('code')
   const back=(result)=>{res.statusCode=302;res.setHeader('Location',result==='google'?'/founder.html':'/founder.html?signin=google-failed');res.end()}
   const cleared=`${pendingCookie}=; Path=/auth/; HttpOnly; SameSite=Lax; Max-Age=0`
   if(!flow||flow.expires<=Date.now()||!code||code.length>512){res.setHeader('Set-Cookie',cleared);return back('google-failed')}
   const response=await fetch(authUrl('token?grant_type=pkce'),{method:'POST',headers:authHeaders,
    body:JSON.stringify({auth_code:code,code_verifier:flow.verifier}),redirect:'error',signal:AbortSignal.timeout(5000)})
   const token=response.ok?(await response.json()).access_token:null
   const subject=token&&await verifiedSubject(token)
   if(!subject){res.setHeader('Set-Cookie',cleared);return back('google-failed')}
   let identity=await verify(token)
   if(!identity){
    try{await store.registerGoogleParent(provider.issuer,subject.subject)}catch{res.setHeader('Set-Cookie',cleared);return back('google-failed')}
    identity=await verify(token)
   }
   if(!identity){res.setHeader('Set-Cookie',cleared);return back('google-failed')}
   const previousId=cookies.split(';').map(v=>v.trim()).find(v=>v.startsWith(cookie+'='))?.slice(cookie.length+1)
   res.setHeader('Set-Cookie',[cleared,startSession(res,identity,token,previousId)])
   return back('google')
  }
  if(path.startsWith('/family-api/')){
   res.setHeader('Content-Type','application/json')
   const result=await api(req,res,path.slice('/family-api'.length))
   res.end(JSON.stringify(result))
   return
  }
  if(req.method!=='GET')throw fail(405,'Method unavailable')
  if(path==='/'||path==='/founder.html'){
   const index=await readFile(new URL('index.html',appRoot),'utf8')
   res.setHeader('Content-Type','text/html; charset=utf-8')
   res.end(index.replace('</head>','<meta name="llc-mode" content="local-family">'+(google?'<meta name="llc-google" content="on">':'')+'</head>'))
   return
  }
  if(path==='/meadow.jpg'||path==='/leaves.jpg'){
   res.setHeader('Content-Type','image/jpeg')
   res.end(await readFile(new URL(path.slice(1),appRoot)))
   return
  }
  if(!/^\/assets\/[a-zA-Z0-9._-]+\.(?:js|css|svg|webp|png)$/.test(path))throw fail(404,'Unavailable')
  res.setHeader('Content-Type',mime[path.slice(path.lastIndexOf('.'))])
  res.end(await readFile(new URL(path.slice(1),appRoot)))
 }catch(error){
  const message=error.message
  const status=error.status??(message==='Access denied'?403:message==='Revision conflict'||error.code==='40001'?409:
   message.startsWith('Invalid')?400:error.code==='ENOENT'?404:503)
  res.statusCode=status
  res.setHeader('Content-Type','application/json')
  res.end(JSON.stringify({error:status===503?'Local service unavailable':status===409?'The saved record or child selection changed. Reload and try again.':message}))
 }
}).listen(port,'127.0.0.1',()=>console.log('Synthetic family preview listening on '+origin))
