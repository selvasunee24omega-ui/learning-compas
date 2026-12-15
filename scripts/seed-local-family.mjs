import {createHmac,randomBytes,randomUUID} from 'node:crypto'
import {writeFile} from 'node:fs/promises'
import pg from 'pg'

const origin=new URL(process.env.LLC_LOCAL_AUTH_ORIGIN)
const database=new URL(process.env.LLC_FIXTURE_ADMIN_DATABASE)
const secret=process.env.LLC_FIXTURE_AUTH_SECRET
const output=process.env.LLC_FIXTURE_OUTPUT
if(origin.protocol!=='http:'||origin.hostname!=='127.0.0.1'||database.hostname!=='127.0.0.1'||!secret||!output)throw Error('Requires the isolated loopback fixture services and an output path')
const encode=value=>Buffer.from(JSON.stringify(value)).toString('base64url')
const payload=encode({role:'service_role',exp:Math.floor(Date.now()/1000)+300})
const head=encode({alg:'HS256',typ:'JWT'})
const signature=createHmac('sha256',secret).update(head+'.'+payload).digest('base64url')
const token=[head,payload,signature].join('.')
const headers={'Content-Type':'application/json',Authorization:'Bearer '+token,apikey:token}
const pool=new pg.Pool({connectionString:database.toString()})
const fixture=[]
try {
 for(const name of ['garden','river']){
  const email=name+'-'+randomBytes(3).toString('hex')+'@example.test'
  const password=randomBytes(24).toString('base64url')
  const response=await fetch(new URL('/admin/users',origin),{method:'POST',headers,body:JSON.stringify({email,password,email_confirm:true})})
  if(!response.ok)throw Error('Synthetic provisioning failed, HTTP '+response.status)
  const {id:subject}=await response.json()
  const account=randomUUID(),family=randomUUID()
  const db=await pool.connect()
  try{
   await db.query('BEGIN')
   await db.query('INSERT INTO llc.account(id) VALUES($1)',[account])
   await db.query('INSERT INTO llc.family(id) VALUES($1)',[family])
   await db.query('INSERT INTO llc.membership(family_id,account_id,active) VALUES($1,$2,true)',[family,account])
   await db.query('INSERT INTO llc.provider_identity(issuer,subject,account_id,active) VALUES($1,$2,$3,true)',[origin.origin+'/auth/v1',subject,account])
   await db.query('COMMIT')
  }catch(error){await db.query('ROLLBACK');throw error}finally{db.release()}
  fixture.push({email,password,account,family})
 }
 await writeFile(output,JSON.stringify(fixture),{mode:0o600,flag:'wx'})
 console.log('Created two isolated synthetic parent accounts.')
}finally{await pool.end()}
