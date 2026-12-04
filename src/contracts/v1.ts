// Proposed v1 boundary primitives. No runtime wiring or external data transfer.
export type BoundaryError = 'invalid'|'conflict'|'unauthorized'|'unavailable'|'quota'|'unsupportedVersion'
export type Result<T> = {ok:true;value:T}|{ok:false;error:BoundaryError}
export type Envelope<T> = {version:1;payload:T}
export function parseEnvelope<T>(raw:unknown,validate:(v:unknown)=>v is T):Result<Envelope<T>> {
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return {ok:false,error:'invalid'}
 const r=raw as Record<string,unknown>
 if(r.version!==1)return {ok:false,error:'unsupportedVersion'}
 if(!validate(r.payload))return {ok:false,error:'invalid'}
 return {ok:true,value:{version:1,payload:r.payload}}
}
export type InquiryOutcome = {kind:'answer';resourceId:string;releaseVersion:string}|{kind:'invitation';offeringId:string}|{kind:'pause'|'gap'|'safety'}
export type ConsentScope = 'external-model'|'cloud-journal'|'analytics'
export type ConsentRequest = {scope:ConsentScope;principalId:string;purpose:string}
export type ConsentPolicy = {authorize(request:ConsentRequest):Promise<Result<{allowed:boolean}>>}
// Until an independently reviewed consent implementation exists, deny external transfer.
export const denyExternalConsent:ConsentPolicy = {async authorize(){return {ok:true,value:{allowed:false}}}}
export type JournalMutation<T> = {expectedRevision:string;payload:T}
export interface JournalRepository<T,M> {
 read():Promise<Result<{revision:string;record:T}>>
 mutate(request:JournalMutation<M>):Promise<Result<{revision:string;record:T}>>
}
export type KnowledgeRequest = {question:string;locale:string;band:string;releaseVersion:string;asOf:string}
export type KnowledgeEvidence = {resourceId:string;releaseVersion:string;source:string;text:string}
export interface KnowledgeRepository {
 retrieve(request:KnowledgeRequest):Promise<Result<KnowledgeEvidence|null>>
}
export function isKnowledgeRequest(v:unknown):v is KnowledgeRequest {
 if(!v||typeof v!=='object'||Array.isArray(v))return false
 const r=v as Record<string,unknown>
 if(!['question','locale','band','releaseVersion','asOf'].every(k=>typeof r[k]==='string'&&(r[k] as string).trim().length>0))return false
 const date=r.asOf as string
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return false
 const d=new Date(date+'T00:00:00Z')
 return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===date
}

export interface InquiryDecision<T> { decide(input:T):Result<InquiryOutcome> }
export interface ContextSelection<T> { select(input:T):Result<readonly {id:string;words:string;voice:'child'|'parent';status:'historical-context'}[]> }
export interface ExpressionSelection<T> { select(input:T):Result<{offeringId:string}|null> }
export type ModelRequest = {purpose:string;modelVersion:string;context:readonly string[]}
export interface ModelGateway<T> { generate(request:ModelRequest):Promise<Result<T>> }
export type AnalyticsEvent = {name:'invitation-offered'|'invitation-declined'|'knowledge-gap';version:1}
export interface AnalyticsSink { record(event:AnalyticsEvent):Promise<Result<null>> }
// No external provider or telemetry enabled by these declarations.
