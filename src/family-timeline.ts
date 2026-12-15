import type {Context,PrivateRecord} from './family-repository.js'
import {livingTimeline} from './living-timeline.js'
// Synthetic synchronous adapter; trusted authorization and catalog publication are separate gates.
export function familyTimeline(context:Context,events:unknown,read:(c:Context)=>PrivateRecord[],current:()=>Context){
 const matches=(c:Context)=>c.familyId===context.familyId&&c.childId===context.childId&&c.generation===context.generation
 if(!matches(current()))throw Error('Context mismatch')
 const records=read(context)
 if(!matches(current())||records.some(r=>r.familyId!==context.familyId||r.childId!==context.childId))throw Error('Context mismatch')
 const scope=JSON.stringify([context.familyId,context.childId])
 const encounters=records.filter(r=>r.kind==='timeline'&&r.payload!==null&&typeof r.payload==='object').map(r=>({...r.payload as object,scope}))
 return livingTimeline(scope,events,encounters)
}
