// Pure policy prototype. Inputs must originate from trusted server-side identity and role storage.
export type StaffRole='administrator'|'editor'|'reviewer'|'release-manager'|'support'|'privacy-safety'
export type AdminAction='staff.manage'|'health.read'|'content.edit'|'content.review'|'release.approve'|'account.support'|'privacy.request'|'safety.manage'|'audit.read'|'usage.aggregate'
const grants:Record<StaffRole,readonly AdminAction[]>={administrator:['staff.manage','health.read','audit.read','usage.aggregate'],editor:['content.edit'],reviewer:['content.review'],'release-manager':['release.approve','health.read'],support:['account.support'],'privacy-safety':['privacy.request','safety.manage','audit.read']}
export function canAdminister(input:{staffId:string;active:boolean;mfaVerified:boolean;expiresAt:number;roles:readonly StaffRole[];action:AdminAction;now:number;authorId?:string;reviewerId?:string}):boolean{
 if(!input.staffId?.trim()||input.active!==true||input.mfaVerified!==true||!Number.isFinite(input.now)||!Number.isFinite(input.expiresAt)||input.expiresAt<=input.now||!Array.isArray(input.roles))return false
 if(!input.roles.some(role=>Object.prototype.hasOwnProperty.call(grants,role)&&grants[role as StaffRole].includes(input.action)))return false
 if(input.action==='content.review')return !!input.authorId?.trim()&&input.authorId!==input.staffId
 if(input.action==='release.approve')return !!input.authorId?.trim()&&!!input.reviewerId?.trim()&&input.authorId!==input.reviewerId&&input.staffId!==input.authorId
 return true
}
// No journal read, impersonation, or arbitrary database access capability exists.
