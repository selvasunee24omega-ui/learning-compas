import {reproductiveInquiry,bodySafetyInquiry} from '../.inquiry-test/inquiry.js'
import {saveEncounter,correctCaption,removeEvent} from '../.inquiry-test/living-timeline-actions.js'
import {randomUUID} from 'node:crypto'
import {validJournal} from '../.inquiry-test/journal.js'
import {ageBands} from '../.inquiry-test/family-development.js'

export const emptyJournal = {observations:[],questions:[],explorations:[],inquiries:[],understanding:[]}
export const journalId = 'a5000000-0000-4000-8000-000000000001'
export const syntheticEvent = process.env.LLC_SYNTHETIC_TIMELINE==='1'?{
 id:'synthetic-paper-discovery',revision:'1',title:'The fictional paper wheel discovery',domain:'Science',
 source:'Synthetic founder preview record',start:1900,end:null,label:'Fictional year 1900',precision:'year',reviewed:true,
}:undefined
export const timelineId = 'a5000000-0000-4000-8000-000000000002'
export const deny = () => { throw Error('Access denied') }
export function familyStore(pool) {
 async function transaction(settings, action) {
  const db=await pool.connect()
  try {
   await db.query('BEGIN ISOLATION LEVEL SERIALIZABLE')
   for(const [key,value] of Object.entries(settings)) await db.query('SELECT set_config($1,$2,true)',['llc.'+key,value])
   const result=await action(db)
   await db.query('COMMIT')
   return result
  } catch(error) {
   await db.query('ROLLBACK')
   throw error
  } finally {db.release()}
 }
 // First Google sign-in creates the parent's account and family (database function checks the Google identity).
 const registerGoogleParent=async(issuer,subject)=>{
  const db=await pool.connect()
  try{return (await db.query('SELECT llc.register_google_parent($1,$2) AS id',[issuer,subject])).rows[0].id}
  finally{db.release()}
 }
 const findActiveAccount=(issuer,subject)=>transaction({issuer,subject},async db=>
  (await db.query('SELECT account_id FROM llc.provider_identity')).rows[0]?.account_id??null)
 const family=(account,action)=>transaction({account},async db=>{
  const membership=(await db.query('SELECT family_id FROM llc.membership WHERE active')).rows
  if(membership.length!==1)deny()
  return action(db,membership[0].family_id)
 })
 const list=account=>family(account,async(db,familyId)=>(await db.query(
  `SELECT c.id,c.nickname,c.band,coalesce(s.active,false) AS consent FROM llc.child c
   LEFT JOIN llc.consent s ON s.family_id=c.family_id AND s.child_id=c.id AND s.purpose='learning'
   WHERE c.family_id=$1 AND c.active AND EXISTS(SELECT 1 FROM llc.child_grant g
     WHERE g.family_id=c.family_id AND g.child_id=c.id AND g.operation='read' AND g.active) ORDER BY c.nickname,c.id`,[familyId])).rows)
 const create=(account,{nickname,band})=>family(account,async(db,familyId)=>{
  if(typeof nickname!=='string'||!nickname.trim()||nickname.length>40||!ageBands.includes(band))throw Error('Invalid profile')
  const id=randomUUID()
  await db.query('INSERT INTO llc.child(family_id,id,nickname,band,active) VALUES($1,$2,$3,$4,true)',[familyId,id,nickname.trim(),band])
  await db.query(`INSERT INTO llc.child_grant(family_id,child_id,account_id,operation,active)
   SELECT $1,$2,$3,operation,true FROM unnest(ARRAY['read','write','export','delete']) operation`,[familyId,id,account])
  return id
 })
 const edit=(account,id,{nickname,band})=>family(account,async(db,familyId)=>{
  if(typeof nickname!=='string'||!nickname.trim()||nickname.length>40||!ageBands.includes(band))throw Error('Invalid profile')
  await canManage(db,familyId,id)
  const result=await db.query('UPDATE llc.child SET nickname=$1,band=$2,revision=revision+1 WHERE family_id=$3 AND id=$4 AND active',[nickname.trim(),band,familyId,id])
  if(!result.rowCount)deny()
 })
 async function canManage(db,familyId,id){
  const result=await db.query(`SELECT g.child_id FROM llc.child_grant g JOIN llc.child c
    ON c.family_id=g.family_id AND c.id=g.child_id
    WHERE g.family_id=$1 AND g.child_id=$2 AND g.operation='write' AND g.active AND c.active`,[familyId,id])
  if(!result.rowCount)deny()
 }
 const consent=(account,id,active)=>family(account,async(db,familyId)=>{
  if(typeof active!=='boolean')throw Error('Invalid consent')
  await canManage(db,familyId,id)
  await db.query(`INSERT INTO llc.consent(family_id,child_id,purpose,active) VALUES($1,$2,'learning',$3)
   ON CONFLICT(family_id,child_id,purpose) DO UPDATE SET active=excluded.active,revision=llc.consent.revision+1`,[familyId,id,active])
  await db.query(`INSERT INTO llc.local_consent_history(family_id,child_id,actor,purpose,decision,policy_version)
   VALUES($1,$2,$3,'learning',$4,'local-preview-1')`,[familyId,id,account,active])
 })
 const selection=(account,id,operation='read')=>family(account,async(db,familyId)=>{
  const row=(await db.query(`SELECT c.id,c.nickname,c.band,c.revision AS profile_revision,coalesce(s.revision,0) AS consent_revision
    FROM llc.child c LEFT JOIN llc.consent s ON s.family_id=c.family_id AND s.child_id=c.id AND s.purpose='learning'
    WHERE c.family_id=$1 AND c.id=$2 AND llc.permitted($3,$1,$2,$4,'learning')`,[familyId,id,account,operation])).rows[0]
  if(!row)deny()
  return {...row,familyId}
 })
 async function executeAuthorized({accountId},command,purpose,selected) {
  const {scope,operation,recordId,revision,payload}=command
  return transaction({account:accountId,family:scope.familyId,child:scope.childId,operation},async db=>{
   const row=(await db.query(`SELECT c.revision AS profile_revision,coalesce(s.revision,0) AS consent_revision,
      llc.permitted($1,$2,$3,$4,$5) AS allowed
      FROM llc.child c LEFT JOIN llc.consent s ON s.family_id=c.family_id AND s.child_id=c.id AND s.purpose='learning'
      WHERE c.family_id=$2 AND c.id=$3`,[accountId,scope.familyId,scope.childId,operation,purpose])).rows[0]
   if(!row?.allowed||row.consent_revision!==selected.consent_revision||row.profile_revision!==selected.profile_revision)deny()
   if(operation==='read'||operation==='export')return (await db.query(
     'SELECT id,revision::integer,kind,payload FROM llc.private_record WHERE family_id=$1 AND child_id=$2',[scope.familyId,scope.childId])).rows
   if(operation==='delete'){
    await db.query('DELETE FROM llc.private_record WHERE family_id=$1 AND child_id=$2',[scope.familyId,scope.childId])
    await db.query(`UPDATE llc.consent SET revision=revision+1 WHERE family_id=$1 AND child_id=$2 AND purpose='learning'`,[scope.familyId,scope.childId])
    return null
   }
   if(recordId===timelineId){
    if(!syntheticEvent||payload?.eventId!==syntheticEvent.id)throw Error('Invalid timeline event')
    const {rows:records}=await db.query('SELECT kind,payload,revision FROM llc.private_record WHERE family_id=$1 AND child_id=$2',[scope.familyId,scope.childId])
    const previous=records.find(row=>row.kind==='timeline')
    const journal=records.find(row=>row.kind==='journal')?.payload
    const entries=previous?.payload??[]
    const original=entries.find(item=>item.eventId===payload.eventId)
    let next
    if(payload.action==='timeline-save'){
     const linked=journal?.observations.find(item=>item.id===payload.encounterId)
     if(!linked||payload.confirmed!==true)throw Error('Invalid encounter')
     next=saveEncounter(entries,scope.childId,syntheticEvent,payload.encounterId,true,true)
     if(next.length===entries.length)return null
    }else if(payload.action==='timeline-caption'&&original&&typeof payload.caption==='string'){
     next=correctCaption(entries,scope.childId,payload.eventId,payload.caption)
    }else if(payload.action==='timeline-remove'&&original){
     next=removeEvent(entries,scope.childId,payload.eventId)
    }else throw Error('Invalid timeline change')
    if(previous)await db.query('UPDATE llc.private_record SET payload=$4,revision=revision+1 WHERE family_id=$1 AND child_id=$2 AND id=$3',
     [scope.familyId,scope.childId,timelineId,JSON.stringify(next)])
    else await db.query("INSERT INTO llc.private_record(family_id,child_id,id,kind,payload) VALUES($1,$2,$3,'timeline',$4)",
     [scope.familyId,scope.childId,timelineId,JSON.stringify(next)])
    return null
   }
   if(recordId!==journalId||!validJournal(payload)||JSON.stringify(payload).length>1_000_000||
    [...payload.observations,...payload.questions,...payload.explorations,...(payload.inquiries??[]).flatMap(i=>i.moments)].some(x=>x.photo!==undefined))throw Error('Invalid journal')
   const records=journal=>[...journal.observations,...journal.questions,...journal.explorations,...(journal.inquiries??[]),...(journal.understanding??[])]
   const {rows:[original]}=await db.query("SELECT payload FROM llc.private_record WHERE family_id=$1 AND child_id=$2 AND id=$3",[scope.familyId,scope.childId,journalId])
   const previous=new Set(records(original?.payload??emptyJournal).map(item=>JSON.stringify(item)))
   if(records(payload).map(item=>JSON.stringify(item)).some(item=>!previous.has(item)&&(reproductiveInquiry(item)||bodySafetyInquiry(item))))throw Error('Invalid sensitive journal content')
   const kind='journal'
   const params=[scope.familyId,scope.childId,recordId,kind,revision,JSON.stringify(payload)]
   const changed=revision===1?await db.query(`INSERT INTO llc.private_record(family_id,child_id,id,kind,revision,payload)
    VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING`,params):await db.query(`UPDATE llc.private_record SET revision=$5,payload=$6
    WHERE family_id=$1 AND child_id=$2 AND id=$3 AND kind=$4 AND revision=$5-1`,params)
   if(!changed.rowCount)throw Error('Revision conflict')
   const {rows:[timeline]}=await db.query("SELECT payload FROM llc.private_record WHERE family_id=$1 AND child_id=$2 AND id=$3",[scope.familyId,scope.childId,timelineId])
   if(timeline){
    const next=timeline.payload.filter(entry=>payload.observations.some(observation=>observation.id===entry.encounterId))
    if(next.length!==timeline.payload.length)await db.query('UPDATE llc.private_record SET payload=$4,revision=revision+1 WHERE family_id=$1 AND child_id=$2 AND id=$3',
     [scope.familyId,scope.childId,timelineId,JSON.stringify(next)])
   }
   return null
  })
 }
 return {findActiveAccount,registerGoogleParent,list,create,edit,consent,selection,executeAuthorized}
}
