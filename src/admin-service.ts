import {adminDecision} from './admin-audit.js'
import type {AdminAuditEvent} from './admin-audit.js'
import type {AdminAction,StaffRole} from './admin-authorization.js'
type StaffSession={staffId:string;active:boolean;mfaVerified:boolean;expiresAt:number;roles:readonly StaffRole[]}
type Target={authorId?:string;reviewerId?:string}
type Tx={session:()=>Promise<StaffSession|null>;target:()=>Promise<Target>;append:(event:AdminAuditEvent)=>void;execute:()=>Promise<unknown>}
type Dependencies={verify:(credential:string)=>Promise<string|null>;now:()=>number;transaction:(staffId:string,action:AdminAction,targetId:string,work:(tx:Tx)=>Promise<{allowed:boolean;value?:unknown}>)=>Promise<{allowed:boolean;value?:unknown}>}
// Trusted server prototype: transaction must lock/recheck current session, roles and target,
// scope execute to the exact action/target, and commit mutation and audit atomically.
export function createAdminService(deps:Dependencies){
 return async(credential:string,action:AdminAction,targetId:string)=>{
  if(typeof credential!=='string'||!credential.trim()||typeof targetId!=='string'||!targetId.trim())throw Error('Access denied')
  const staffId=await deps.verify(credential)
  if(!staffId)throw Error('Access denied')
  const result=await deps.transaction(staffId,action,targetId,async tx=>{
   const session=await tx.session()
   if(!session||session.staffId!==staffId)return {allowed:false}
   const target=action==='content.review'||action==='release.approve'?await tx.target():{}
   const allowed=adminDecision({...session,action,now:deps.now(),authorId:target.authorId,reviewerId:target.reviewerId},tx.append)
   if(!allowed)return {allowed:false}
   return {allowed:true,value:await tx.execute()}
  })
  if(!result.allowed)throw Error('Access denied')
  return result.value
 }
}
