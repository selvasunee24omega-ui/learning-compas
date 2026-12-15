import type {Context,PrivateRecord} from './family-repository.js'
// Fixture planner only; no durable jobs or deletion completion claims.
export function planDataRight(context:Context,operation:'export'|'delete',records:PrivateRecord[],authorized:boolean,current:Context,confirmed:boolean){
 if(authorized!==true||confirmed!==true||!['export','delete'].includes(operation)||context.familyId!==current.familyId||context.childId!==current.childId||context.generation!==current.generation||records.some(r=>r.familyId!==context.familyId||r.childId!==context.childId))throw Error('Access denied')
 return {operation,scope:{familyId:context.familyId,childId:context.childId},records:records.map(r=>({id:r.id,revision:r.revision})),status:'planned' as const}
}
