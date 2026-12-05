// LLC-65: pure projection, not authorization or persistence.
export type Event = {id:string; revision:string; title:string; domain:string; location?:string; source:string; start:number|null; end:number|null; label:string; precision:'year'|'approximate'|'range'|'unknown'; reviewed:true};
export type Encounter = {scope:string; eventId:string; revision:string; encounterId:string; confirmed:true; saved:true; syntheticSample?:false};
const record=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const nonempty=(v:unknown):v is string=>typeof v==='string'&&v.trim().length>0;
const year=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v);
export function astronomicalYear(era:'BCE'|'CE',n:number):number {
 if(!year(n)||n<1||(era!=='BCE'&&era!=='CE'))throw new Error('Invalid historical year');
 return era==='BCE'?1-n:n;
}
export function yearsBeforeEpoch(age:number,epoch:number):number {
 if(!year(age)||age<0||!year(epoch)||!year(epoch-age))throw new Error('Invalid deep-time estimate');
 return epoch-age;
}
export function validEvent(v:unknown):v is Event {
 if(!record(v)||v.reviewed!==true||![v.id,v.revision,v.title,v.domain,v.source,v.label].every(nonempty)||(v.location!==undefined&&!nonempty(v.location)))return false;
 if(v.precision==='unknown')return v.start===null&&v.end===null;
 if(!year(v.start))return false;
 if(v.precision==='year')return v.end===null;
 if(v.precision==='range')return year(v.end)&&v.end>=v.start;
 return v.precision==='approximate'&&(v.end===null||(year(v.end)&&v.end>=v.start));
}
function validEncounter(v:unknown):v is Encounter {
 return record(v)&&[v.scope,v.eventId,v.revision,v.encounterId].every(nonempty)&&v.confirmed===true&&v.saved===true&&(v.syntheticSample===undefined||v.syntheticSample===false);
}
export function livingTimeline(scope:unknown, events:unknown, encounters:unknown): Event[] {
 if(!nonempty(scope)||!Array.isArray(events)||!Array.isArray(encounters))return [];
 const eligible=encounters.filter(validEncounter).filter(e=>e.scope===scope);
 const counts=new Map<string,number>();
 for(const e of events)if(record(e)&&nonempty(e.id))counts.set(e.id,(counts.get(e.id)??0)+1);
 return events.filter(validEvent).filter(e=>counts.get(e.id)===1&&eligible.some(a=>a.eventId===e.id&&a.revision===e.revision))
 .map(e=>({id:e.id,revision:e.revision,title:e.title,domain:e.domain,location:e.location,source:e.source,start:e.start,end:e.end,label:e.label,precision:e.precision,reviewed:true as const}))
 .sort((a,b)=>(a.start??Infinity)-(b.start??Infinity)||a.id.localeCompare(b.id));
}
