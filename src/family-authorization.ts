// Pure policy prototype. Inputs must originate from a trusted server, never the client.
export type Operation='read'|'write'|'export'|'delete'
export type Membership={accountId:string;familyId:string;active:boolean}
export type Child={id:string;familyId:string;active:boolean}
export type Grant={accountId:string;familyId:string;childId:string;active:boolean;operations:readonly Operation[]}
export type Consent={familyId:string;childId:string;purpose:string;active:boolean}
export type Session={accountId:string;expiresAt:number;revoked:boolean}
export type Request={familyId:string;childId:string;operation:Operation;purpose:string}
export function authorize(session:Session|null,request:Request,membership:Membership|null,child:Child|null,grant:Grant|null,consent:Consent|null,now:number):boolean{
 if(!session||!membership||!child||!grant||!Number.isFinite(now)||!Number.isFinite(session.expiresAt)||session.expiresAt<=now||session.revoked!==false)return false
 if(![session.accountId,request.familyId,request.childId,request.purpose].every(v=>typeof v==='string'&&v.trim().length>0))return false
 if(!['read','write','export','delete'].includes(request.operation))return false
 if(membership.active!==true||membership.accountId!==session.accountId||membership.familyId!==request.familyId)return false
 if(child.active!==true||child.id!==request.childId||child.familyId!==request.familyId)return false
 if(grant.active!==true||grant.accountId!==session.accountId||grant.familyId!==request.familyId||grant.childId!==request.childId||!Array.isArray(grant.operations)||!grant.operations.includes(request.operation))return false
 // Deletion must remain possible after consent withdrawal, subject to verified entitlement.
 return request.operation==='delete'||!!consent&&consent.active===true&&consent.familyId===request.familyId&&consent.childId===request.childId&&consent.purpose===request.purpose
}
