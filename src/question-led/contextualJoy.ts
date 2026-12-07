import type {Pack} from '../pedagogy.js'
import {selectJoy,joyModes} from '../joy.js'
import type {JoyContext} from '../joy.js'
import {reviewedConcept} from './reviewedConcept.js'
// The caller must supply authenticated content and actual encounter policy, never invented readiness.
export function contextualJoy(question:string,pack:Pack|null|undefined,context:Omit<JoyContext,'conceptId'>){
 if(!pack) return null
 const conceptId=reviewedConcept(question,context.inquiry.ageBand,pack)
 if(!conceptId) return null
 return selectJoy({...context,conceptId},pack.offerings,pack.resources)
}

// Discover eligible modes using the same policy as the actual invitation.
export function contextualJoyOptions(question:string,pack:Pack|null|undefined,context:Omit<JoyContext,'conceptId'|'requestedMode'>){
 return joyModes.flatMap(mode=>{const resource=contextualJoy(question,pack,{...context,requestedMode:mode});return resource?[{mode,id:resource.id,title:resource.title}]:[]})
}
