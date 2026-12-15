import type {Operation} from './family-authorization.js'
import type {Scope} from './family-repository.js'
type Identity={accountId:string}
type Command={scope:Scope;operation:Operation;recordId?:string;revision?:number;payload?:unknown}
type Dependencies={verify:(credential:string)=>Promise<Identity|null>;executeAuthorized:(identity:Identity,command:Command,purpose:'learning')=>Promise<unknown>}
// Trusted service boundary prototype. executeAuthorized MUST check authorization and perform the operation atomically.
// No HTTP mounting, provider integration or production database grants.
export function createFamilyApi(deps:Dependencies){
 return async function request(credential:string,scope:Scope,operation:Operation,body:unknown={}){
  const identity=await deps.verify(credential)
  if(!identity||typeof identity.accountId!=='string'||!identity.accountId.trim())throw Error('Access denied')
  if(!scope||![scope.familyId,scope.childId].every(v=>typeof v==='string'&&v.trim())||!['read','write','export','delete'].includes(operation))throw Error('Invalid request')
  const command:Command={scope:{familyId:scope.familyId,childId:scope.childId},operation}
  if(operation==='write'||operation==='delete'){
   if(!body||typeof body!=='object'||Array.isArray(body))throw Error('Invalid request')
   const b=body as Record<string,unknown>
   if(typeof b.recordId!=='string'||!b.recordId.trim()||typeof b.revision!=='number'||!Number.isSafeInteger(b.revision)||b.revision<1)throw Error('Invalid request')
   command.recordId=b.recordId;command.revision=b.revision
   if(operation==='write')command.payload=structuredClone(b.payload)
  }
  return deps.executeAuthorized({accountId:identity.accountId},command,'learning')
 }
}
