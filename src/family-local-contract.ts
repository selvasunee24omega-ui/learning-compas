import type {AgeBand} from './inquiry.js'
import type {Journal} from './journal.js'
import type {Event} from './living-timeline.js'
export type LocalProfile={id:string;nickname:string;band:AgeBand;consent:boolean}
export type LocalSelection={id:string;band:AgeBand;context:string}
export type LocalState={profiles:LocalProfile[];selected?:LocalSelection}
export type TimelineEntry={event:Event;encounterId:string;learnedOn:string;caption?:string}
export type LocalJournal={journal:Journal;revision:number;timeline:TimelineEntry[];syntheticEvent?:Event}
