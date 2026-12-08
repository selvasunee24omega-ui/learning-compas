import {canAdminister} from './admin-authorization.js'
import type {AdminAction} from './admin-authorization.js'
type Policy=Parameters<typeof canAdminister>[0]
export type AdminAuditEvent=Readonly<{staffId:string;action:AdminAction;at:number;outcome:'allowed'|'denied'}>
const actions:readonly AdminAction[]=['staff.manage','health.read','content.edit','content.review','release.approve','account.support','privacy.request','safety.manage','audit.read','usage.aggregate']
// Pure prototype. Trusted server supplies identity/time. No arbitrary payload or child data.
// A real mutation must commit its audit event atomically with the operation.
export function adminDecision(input:Policy,append:(event:AdminAuditEvent)=>void):boolean{
 if(!actions.includes(input.action)||typeof input.staffId!=='string'||!input.staffId.trim()||!Number.isFinite(input.now))return false
 const allowed=canAdminister(input)
 append(Object.freeze({staffId:input.staffId,action:input.action,at:input.now,outcome:allowed?'allowed':'denied'}))
 return allowed
}
