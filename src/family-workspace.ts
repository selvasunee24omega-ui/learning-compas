import type {Context,PrivateRecord} from './family-repository.js'
import {buildEngineContext,type Development} from './family-engine-context.js'
import {familyTimeline} from './family-timeline.js'
export async function loadFamilyWorkspace(context:Context,development:Development,events:unknown,read:(c:Context)=>Promise<PrivateRecord[]>,current:()=>Context){
 const captured={...context}
 const matches=()=>{const c=current();return c.familyId===captured.familyId&&c.childId===captured.childId&&c.generation===captured.generation}
 if(!matches())throw Error('Context mismatch')
 const records=await read(captured)
 if(!matches()||records.some(r=>r.familyId!==captured.familyId||r.childId!==captured.childId))throw Error('Context mismatch')
 const engine=buildEngineContext(captured,development,()=>records,current)
 const timeline=familyTimeline(captured,events,()=>records,current)
 return {scope:captured,engine,timeline}
}
