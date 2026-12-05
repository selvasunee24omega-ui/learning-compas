import {LivingTimelineView} from './living-timeline-view'
import {livingTimeline} from './living-timeline'
import type {Event} from './living-timeline'

// Isolated development fixture; never mount in the parent production navigation.
const events:Event[]=[
 {id:'fixture-a',revision:'1',title:'Example ancient event',domain:'History',location:'Example region',source:'Synthetic fixture — not a historical source',start:-100,end:-90,label:'Illustrative date range',precision:'range',reviewed:true},
 {id:'fixture-b',revision:'1',title:'Example scientific discovery',domain:'Science',location:'Example region',source:'Synthetic fixture — not a historical source',start:1900,end:null,label:'Illustrative year',precision:'year',reviewed:true},
 {id:'fixture-hidden',revision:'1',title:'Unencountered fixture',domain:'Science',source:'Synthetic fixture',start:2000,end:null,label:'Illustrative year',precision:'year',reviewed:true}
]
export function LivingTimelinePreview(){
 const visible=livingTimeline('preview-only',events,events.slice(0,2).map(e=>({scope:'preview-only',eventId:e.id,revision:e.revision,encounterId:'fixture-'+e.id,confirmed:true,saved:true})))
 return <div><p role="note">Development preview — fictional records only. Nothing is saved.</p><LivingTimelineView events={visible}/></div>
}
