// LLC-65: pure prototype; not authorization or persistence.
export type Event = {id:string; start:number|null; end:number|null; label:string; reviewed:boolean};
export type Encounter = {scope:string; eventId:string; encounterId:string; confirmed:boolean; saved:boolean; syntheticSample?:boolean};
export function livingTimeline(scope:string, events:readonly Event[], encounters:readonly Encounter[]): Event[] {
 if(!scope.trim()) return [];
 const eligible=new Set(encounters.filter(e=>e.scope===scope && e.confirmed===true && e.saved===true && !e.syntheticSample && e.encounterId.trim()).map(e=>e.eventId));
 const counts=new Map<string,number>();
 for(const e of events) counts.set(e.id,(counts.get(e.id)??0)+1);
 return events.filter(e=>e.reviewed===true && e.id.trim() && counts.get(e.id)===1 && eligible.has(e.id) && e.label.trim() && (e.start===null ? e.end===null : Number.isFinite(e.start) && (e.end===null || (Number.isFinite(e.end)&&e.end>=e.start))))
 .map(e=>({...e})).sort((a,b)=>(a.start??Infinity)-(b.start??Infinity)||a.id.localeCompare(b.id));
}
