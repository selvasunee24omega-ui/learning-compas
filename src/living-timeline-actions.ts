import {validEvent} from './living-timeline.js'
import type {Encounter} from './living-timeline.js'
// Synthetic reducer only; caller must establish authorization and actual exposure.
export type SavedRecord=Encounter & {caption?:string}
export function saveEncounter(records:readonly SavedRecord[],scope:string,event:unknown,encounterId:string,confirmed:boolean,voluntary:boolean):SavedRecord[]{
 if(!scope.trim()||!encounterId.trim()||confirmed!==true||voluntary!==true||!validEvent(event))return [...records]
 if(records.some(r=>r.scope===scope&&r.eventId===event.id&&r.revision===event.revision&&r.encounterId===encounterId))return [...records]
 return [...records,{scope,eventId:event.id,revision:event.revision,encounterId,confirmed:true,saved:true}]
}
export function correctCaption(records:readonly SavedRecord[],scope:string,eventId:string,caption:string):SavedRecord[]{
 return records.map(r=>r.scope===scope&&r.eventId===eventId?{...r,caption:caption.trim().slice(0,500)}:r)
}
export function removeEvent(records:readonly SavedRecord[],scope:string,eventId:string):SavedRecord[]{
 return records.filter(r=>!(r.scope===scope&&r.eventId===eventId))
}
