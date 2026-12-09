import {recentLibraryAccess} from '../pedagogy.js'
import type {Pack,Resource,LibraryDetail} from '../pedagogy.js'
import type {AgeBand} from '../inquiry.js'
import {reviewedConcept} from './reviewedConcept.js'
export type LibraryContext={band:AgeBand;language:string;willing:boolean;safe:boolean;paused:boolean;sensitive:boolean;privateInner:boolean;requested:boolean;skipped:readonly string[];medium?:LibraryDetail['medium'];readinessConfirmed:boolean;today:string}
// Caller supplies authenticated toolkit and actual encounter context.
export function contextualLibraryOptions(question:string,pack:Pack|null|undefined,ctx:LibraryContext):Resource[] {
 if(!pack||!ctx.readinessConfirmed||!ctx.requested||!ctx.willing||!ctx.safe||ctx.paused||ctx.sensitive||ctx.privateInner)return []
 const concept=reviewedConcept(question,ctx.band,pack)
 if(!concept)return []
 const ids=new Set(pack.offerings.filter(o=>o.status==='approved'&&o.band===ctx.band&&o.conceptId===concept).flatMap(o=>o.resourceIds??(o.resourceId?[o.resourceId]:[])))
 return pack.resources.filter(r=>ids.has(r.id)&&!ctx.skipped.includes(r.id)&&r.status==='approved'&&r.safe===true&&r.language===ctx.language&&r.bands.some(b=>b===ctx.band)&&Boolean(r.source?.trim())&&r.detail?.entry==='any-suitable-stage'&&r.detail.library!==undefined&&(!ctx.medium||r.detail.library.medium===ctx.medium)&&recentLibraryAccess(r.detail.library.availabilityChecked,ctx.today)&&!r.detail.joy&&['original','link-only'].includes(r.rights)&&(r.rights!=='link-only'||Boolean(r.href))&&validLink(r.href))
}

function validLink(href:string|undefined){if(!href)return true;try{const u=new URL(href);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}}


export function contextualLibrary(question:string,pack:Pack|null|undefined,ctx:LibraryContext):Resource|null{return contextualLibraryOptions(question,pack,ctx)[0]??null}
