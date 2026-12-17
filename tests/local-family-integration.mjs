import assert from 'node:assert/strict'
import {readFile,mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import {chromium} from 'playwright'
import pg from 'pg'

const base=process.env.LLC_TEST_ORIGIN??'http://127.0.0.1:4320'
const auth=process.env.LLC_LOCAL_AUTH_ORIGIN??'http://127.0.0.1:54441'
const [first,second]=JSON.parse(await readFile(process.env.LLC_FIXTURE_OUTPUT,'utf8'))
const evidence=process.env.LLC_SCREENSHOTS
const axe=process.env.LLC_AXE_PATH
if(evidence)await mkdir(evidence,{recursive:true})
const checks=[]
async function request(route,code,body,cookie,origin=base){
 const response=await fetch(base+'/family-api/'+route,{
  headers:{...(cookie&&{Cookie:cookie}),...(body&&{Origin:origin,'Content-Type':'application/json'})},
  ...(body&&{method:'POST',body:JSON.stringify(body)})
 })
 assert.equal(response.status,code,route+' '+response.status)
 assert.equal(response.headers.get('cache-control'),'no-store')
 return {data:await response.json(),cookie:response.headers.getSetCookie()[0]}
}
const credentials=({email,password})=>({email,password})
const signIn=async user=>{
 const {cookie}=await request('login',200,credentials(user))
 assert.match(cookie,/HttpOnly; SameSite=Strict/)
 return cookie.split(';')[0]
}
const prefix='Synthetic '+Date.now()
await request('state',401)
await request('login',403,credentials(first),undefined,'http://127.0.0.1:9999')
await request('login',401,{email:first.email,password:'unrecognized'})
await request('state',401,undefined,'llc_local_session=invalid')
assert.equal((await fetch(auth+'/user',{headers:{Authorization:'Bearer invalid'}})).status,403)
const a=await signIn(first),b=await signIn(second)
for(const [cookie,nickname] of [[a,prefix+' Pine'],[a,prefix+' Mango'],[b,prefix+' River']]){
 await request('profiles',200,{nickname,band:'6-9'},cookie)
}
const profiles=async cookie=>(await request('state',200,undefined,cookie)).data.profiles
const find=async(cookie,name)=>(await profiles(cookie)).find(p=>p.nickname===prefix+' '+name)
const pine=await find(a,'Pine'),mango=await find(a,'Mango'),river=await find(b,'River')
for(const [cookie,id] of [[a,pine.id],[a,mango.id],[b,river.id]])await request('consent',200,{id,active:true},cookie)
async function select(cookie,id) {
 await request('select',200,{id},cookie)
 return (await request('state',200,undefined,cookie)).data.selected.context
}
await request('select',403,{id:pine.id},b)
await request('consent',403,{id:pine.id,active:false},b)
await request('profile-edit',403,{id:pine.id,nickname:'Wrong family',band:'6-9'},b)
await request('erase-child',403,{id:pine.id},b)
const context=await select(a,pine.id)
const journal=(await request('journal',200,{context},a)).data.journal
assert.deepEqual(journal.observations,[])
const entry={id:'synthetic-pine-note',date:'2026-12-09',title:'Fictional wheel appears in a practice story',senses:'Paper made a rasp',surprise:'',place:'Fictional room'}
await request('write',200,{context,revision:1,journal:{...journal,observations:[entry]}},a)
await request('write',409,{context,revision:1,journal},a)
await request('write',400,{context,revision:2,journal:{...journal,observations:[{...entry,photo:'data:image/png;base64,aaaa'}]}},a)
const {syntheticEvent}= (await request('journal',200,{context},a)).data
await request('timeline-save',400,{context,eventId:syntheticEvent.id,encounterId:'unknown',confirmed:true},a)
await request('timeline-save',400,{context,eventId:syntheticEvent.id,encounterId:entry.id,confirmed:false},a)
for(let i=0;i<2;i++)await request('timeline-save',200,{context,eventId:syntheticEvent.id,encounterId:entry.id,confirmed:true},a)
await request('timeline-caption',200,{context,eventId:syntheticEvent.id,caption:'Synthetic caption'},a)
const copied=(await request('export',200,{context},a)).data
assert.equal(copied.timeline.length,1)
assert.equal(copied.timeline[0].caption,'Synthetic caption')
assert.equal(copied.journal.observations[0].id,entry.id)
const sibling=await select(a,mango.id)
await request('journal',409,{context},a)
const siblingJournal=(await request('journal',200,{context:sibling},a)).data
assert.deepEqual(siblingJournal.journal.observations,[])
assert.deepEqual(siblingJournal.timeline,[])
assert.deepEqual((await request('journal',200,{context:await select(b,river.id)},b)).data.timeline,[])
await request('journal',409,{context:sibling},b)
const original=await select(a,pine.id)
const parallel=await signIn(first)
await request('consent',200,{id:pine.id,active:false},parallel)
for(const route of ['journal','export','write'])await request(route,403,{context:original,revision:2,journal},a)
await request('select',403,{id:pine.id},a)
await request('erase-child',200,{id:pine.id},parallel)
await request('consent',200,{id:pine.id,active:true},parallel)
const restored=await select(a,pine.id)
assert.deepEqual((await request('journal',200,{context:restored},a)).data.timeline,[])
assert.deepEqual((await request('journal',200,{context:restored},a)).data.journal.observations,[])
await request('logout',200,{},parallel)
await request('state',401,undefined,parallel)
if(process.env.LLC_EXPIRY_TEST_ORIGIN){
 const oldBase=base
 const url=process.env.LLC_EXPIRY_TEST_ORIGIN
 const login=await fetch(url+'/family-api/login',{method:'POST',headers:{Origin:url,'Content-Type':'application/json'},body:JSON.stringify(credentials(first))})
 assert.equal(login.status,200)
 const cookie=login.headers.getSetCookie()[0].split(';')[0]
 await new Promise(resolve=>setTimeout(resolve,1200))
 assert.equal((await fetch(url+'/family-api/state',{headers:{cookie}})).status,401,oldBase)
}
if(process.env.LLC_TEST_DATABASE_URL){
 const db=new pg.Client({connectionString:process.env.LLC_TEST_DATABASE_URL})
 await db.connect()
 try{
  assert.equal((await db.query('SELECT count(*)::int AS count FROM llc.private_record')).rows[0].count,0)
  await assert.rejects(db.query('SELECT * FROM llc.local_consent_history'),{code:'42501'})
  await assert.rejects(db.query('UPDATE llc.local_consent_history SET decision=false'),{code:'42501'})
  await assert.rejects(db.query('SELECT * FROM auth.users'),{code:'42501'})
  await db.query('BEGIN')
  await db.query("SELECT set_config('llc.account',$1,true),set_config('llc.family',$2,true),set_config('llc.child',$3,true),set_config('llc.operation','write',true)",[second.account,first.family,pine.id])
  await assert.rejects(db.query("INSERT INTO llc.private_record(family_id,child_id,id,kind,payload) VALUES($1,$2,'07000000-1000-4000-8000-000000000000','journal','{}')",[first.family,pine.id]),{code:'42501'})
  await db.query('ROLLBACK')
 }finally{await db.end()}
}
console.log('Provider, HTTP session, account, sibling, consent, records, revision, export, erase and database checks passed.')
const browser=await chromium.launch()
try{
 for(const width of [390,1280]){
  const context=await browser.newContext({bypassCSP:Boolean(axe),viewport:{width,height:900}})
  const page=await context.newPage()
  const capture=async id=>{
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
   if(axe){
    await page.addScriptTag({path:axe})
    const report=await page.evaluate(async()=>{const {violations,incomplete}=await window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return {violations:violations.map(({id,nodes})=>({id,targets:nodes.map(n=>n.target)})),incomplete:incomplete.map(x=>x.id)}})
    checks.push({id,width,...report})
   }
   if(evidence)await page.screenshot({path:join(evidence,id+'-'+width+'.png'),fullPage:true,animations:'disabled'})
  }
  await page.goto(base)
  await page.getByRole('heading',{name:'Parent sign-in'}).waitFor()
  await capture('01-sign-in')
  await page.evaluate(()=>localStorage.setItem('learning-compass.journal.v1','synthetic-quarantined-data'))
  await page.getByLabel('Email',{exact:true}).fill(first.email)
  await page.getByLabel('Password',{exact:true}).fill(first.password)
  await page.getByRole('button',{name:'Sign in',exact:true}).click()
  await page.getByRole('heading',{name:'Our family'}).waitFor()
  await capture('02-family')
  const nickname='Synthetic Leaf '+width+' '+Date.now()
  await page.getByText('Add a child',{exact:true}).click()
  const addChild=page.locator('details').filter({has:page.getByText('Add a child',{exact:true})})
  await addChild.getByLabel('Nickname',{exact:true}).fill(nickname)
  await addChild.getByLabel('Developmental context').selectOption('6-9')
  await page.getByRole('button',{name:'Add child',exact:true}).click()
  const card=page.locator('article.family-profile').filter({hasText:nickname})
  await card.getByText('Profile and privacy',{exact:true}).click()
  await capture('03-consent')
  await card.getByRole('button',{name:'Allow learning records'}).click()
  await card.getByRole('button',{name:/Open .* learning space/}).click()
  await page.getByRole('heading',{name:'Every day holds a wonder.'}).waitFor()
  await page.evaluate(()=>{location.hash='observe'})
  await page.getByLabel('What did we notice?').fill('The evening sky changed and the sunset moved.')
  await capture('04-observe')
  await page.getByRole('button',{name:'Save observation'}).click()
  await page.getByRole('link',{name:'Explore this noticing'}).click()
  await page.getByRole('button',{name:'Open the full toolkit'}).click()
  await page.getByRole('heading',{name:'Which part of the evening sky changed for you?'}).waitFor()
  await capture('05-inquiry')
  await page.getByRole('link',{name:'Journal',exact:true}).click()
  await page.getByText('The evening sky changed and the sunset moved.',{exact:true}).first().waitFor()
  await capture('06-journal')
  await page.getByRole('button',{name:'Living Timeline',exact:true}).click()
  await page.getByText('No recorded encounters in this view.').waitFor()
  await capture('07-timeline-empty')
  await page.getByText('Record a synthetic practice encounter',{exact:true}).click()
  await page.getByLabel(/We actually encountered/).check()
  await page.getByRole('button',{name:'Save encountered event'}).click()
  await page.getByRole('heading',{name:'The fictional paper wheel discovery',exact:true}).first().waitFor()
  await capture('08-timeline-saved')
  await page.reload()
  await page.getByRole('heading',{name:'Our family'}).waitFor()
  await page.getByRole('button',{name:'Open '+nickname+'’s learning space',exact:true}).click()
  await page.getByRole('button',{name:'Living Timeline',exact:true}).click()
  await page.getByText('1 recorded encounter in this view.').waitFor()
  await page.getByRole('link',{name:'Revisit the journal observation'}).click()
  await page.getByText('The evening sky changed and the sunset moved.',{exact:true}).first().waitFor()
  const secondTab=await context.newPage()
  await secondTab.goto(base)
  await secondTab.getByRole('button',{name:'Open '+prefix+' Mango’s learning space',exact:true}).click()
  await secondTab.getByRole('link',{name:'Today',exact:true}).waitFor()
  await page.getByRole('heading',{name:'Our family'}).waitFor()
  assert.equal(await page.getByText('The evening sky changed and the sunset moved.',{exact:true}).count(),0)
  await secondTab.close()
  await page.getByRole('button',{name:'Our family',exact:true}).click()
  await page.getByRole('button',{name:'Open '+prefix+' Mango’s learning space',exact:true}).click()
  await page.getByRole('button',{name:'Living Timeline',exact:true}).click()
  await page.getByText('No recorded encounters in this view.').waitFor()
  await page.getByRole('button',{name:'Sign out',exact:true}).click()
  await page.getByRole('heading',{name:'Parent sign-in'}).waitFor()
  assert.equal(await page.evaluate(()=>localStorage.getItem('learning-compass.journal.v1')),'synthetic-quarantined-data')
  assert.deepEqual(await page.evaluate(()=>Object.keys(sessionStorage).filter(key=>key.startsWith('learning-compass.'))),[])
  await context.close()
  console.log('Integrated browser parent journey passed at '+width+' px.')
 }
}finally{await browser.close()}
console.log(JSON.stringify(checks,null,2))
assert.equal(checks.filter(check=>check.violations.length).length,0,'axe violation in walkthrough')
