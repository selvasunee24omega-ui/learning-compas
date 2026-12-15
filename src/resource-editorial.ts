import {canAdminister} from './admin-authorization.js'
import type {StaffRole} from './admin-authorization.js'
// Pure review transition policy; trusted server must load and lock record/session.
type Session={staffId:string;active:boolean;mfaVerified:boolean;expiresAt:number;roles:readonly StaffRole[]}
export type ReviewRecord={id:string;revision:string;authorId:string;state:'draft'|'reviewed'|'withdrawn';reviewerId?:string;evidence?:readonly string[]}
export function reviewResource(r:ReviewRecord,s:Session,now:number,evidence:readonly string[]):ReviewRecord|null{
 if(r.state!=='draft'||!r.id.trim()||!r.revision.trim()||!canAdminister({...s,now,action:'content.review',authorId:r.authorId}))return null
 // Separate evidence references for accuracy, rights, developmental fit, safety, accessibility.
 if(evidence.length!==5||evidence.some(x=>typeof x!=='string'||!x.trim())||new Set(evidence).size!==5)return null
 return {...r,state:'reviewed',reviewerId:s.staffId,evidence:[...evidence]}
}
export function withdrawResource(r:ReviewRecord,s:Session,now:number):ReviewRecord|null{
 if(!canAdminister({...s,now,action:'safety.manage'}))return null
 return {...r,state:'withdrawn'}
}
// Review is not release approval. No signing or parent-facing projection here.
