import type {Context} from './family-repository.js'
export type MediaReservation=Context & {objectId:string;recordId:string;expiresAt:number;maxBytes:number;mime:string}
const types=new Set(['image/jpeg','image/png','image/webp'])
// Fixture guard only: actual byte validation, authorization and storage remain server responsibilities.
export function validateMediaCompletion(r:MediaReservation,current:Context,actual:{bytes:number;mime:string},now:number){
 if(r.familyId!==current.familyId||r.childId!==current.childId||r.generation!==current.generation||!Number.isFinite(now)||!Number.isFinite(r.expiresAt)||now>=r.expiresAt||!r.objectId?.trim()||!r.recordId?.trim()||!types.has(r.mime)||actual.mime!==r.mime||!Number.isSafeInteger(actual.bytes)||actual.bytes<=0||!Number.isSafeInteger(r.maxBytes)||actual.bytes>r.maxBytes)throw Error('Invalid media completion')
 return {familyId:r.familyId,childId:r.childId,recordId:r.recordId,objectId:r.objectId}
}
