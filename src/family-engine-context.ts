import type {Context,PrivateRecord} from './family-repository.js'
import type {AgeBand} from './inquiry.js'
export type Development={familyId:string;childId:string;band:AgeBand}
const bands=['unknown','0-3','3-6','6-9','9-12','12-15','15-18']
const kinds=new Set(['encounter','question','understanding','vocabulary','expression','reflection','readiness','interest'])
// Synthetic adapter; repository authorization must be enforced by trusted service.
export function buildEngineContext(context:Context,development:Development,read:(c:Context)=>PrivateRecord[],current:()=>Context){
 const matches=(s:Context)=>s.familyId===context.familyId&&s.childId===context.childId&&s.generation===context.generation
 if(!matches(current())||development.familyId!==context.familyId||development.childId!==context.childId||!bands.includes(development.band))throw Error('Context mismatch')
 const records=read(context)
 if(!matches(current())||records.some(r=>r.familyId!==context.familyId||r.childId!==context.childId))throw Error('Context mismatch')
 return {scope:{...context},band:development.band,records:structuredClone(records.filter(r=>kinds.has(r.kind)))}
}
