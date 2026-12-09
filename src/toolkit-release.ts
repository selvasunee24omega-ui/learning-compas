import { revisionHistory } from './question-led/epistemicIntegrity.js'
import { validJoy } from './joy.js'
import { practices } from './thinking-practices.js'
import { resourceKinds, libraryMedia } from './pedagogy.js'
import type { Offering, Pack, Resource, ResourceDetail } from './pedagogy.js'

type EditorialRecord = ResourceDetail & {
  resourceId:string; tool:Resource['kind']; review:string; approval:'pending'|'blocked'
}
type Staging = {pack:Pack; editorial:{release:'blocked'; records:EditorialRecord[]}}
type Evidence = {source:string; rights:string; safety:string; access:string}
const bands = ['0-3','3-6','6-9','9-12','12-15','15-18']
const depths = ['meaning','representation','relationships','procedure','reasoning','transfer','discernment']

function text(value:unknown): value is string {
  return typeof value === 'string' && Boolean(value.trim())
}

function validGuidance(guidance:ResourceDetail['guidance']) {
  if (guidance === undefined) return true
  if (!guidance || ![guidance.before,guidance.during,guidance.after].every(text)
      || (guidance.practice !== undefined && !Object.hasOwn(practices,guidance.practice))
      || (guidance.deeper !== undefined && !text(guidance.deeper))) return false
  const words = guidance.vocabulary
  return words === undefined || (Array.isArray(words) && words.length <= 6
    && words.every(item => item && [item.word,item.meaning,item.example].every(text)))
}

function https(value:string) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password
  } catch { return false }
}

export function stageToolkit(raw:unknown): Staging {
  const snapshot = raw as Staging
  const {pack, editorial} = snapshot ?? {}
  if (!text(pack?.version) || !Array.isArray(pack.offerings) || !Array.isArray(pack.resources)
      || editorial?.release !== 'blocked' || !Array.isArray(editorial.records)) throw Error('Invalid toolkit snapshot')
  const ids = new Set<string>()
  const resources = new Map<string, Resource>()
  for (const r of pack.resources) {
    if (!r || !text(r.id) || ids.has(r.id) || !text(r.title) || !text(r.source) || !text(r.instruction)
        || !text(r.language) || !Array.isArray(r.bands) || !r.bands.length || r.bands.some((b:string) => !bands.includes(b))
        || !r.kind || !resourceKinds.includes(r.kind) || r.status !== 'draft' || r.safe !== false
        || !['original','link-only','unknown'].includes(r.rights)
        || (r.href !== undefined && (!text(r.href) || !https(r.href)))) throw Error('Invalid toolkit resource')
    ids.add(r.id)
    resources.set(r.id,r)
  }
  for (const o of pack.offerings) {
    if (!o || !text(o.id) || ids.has(o.id) || !text(o.conceptId) || !text(o.target) || !text(o.source)
        || !bands.includes(o.band) || !depths.includes(o.depth) || !['foundation','discovery'].includes(o.provision)
        || o.status !== 'draft' || !Array.isArray(o.terms) || !o.terms.length || !o.terms.every(text)
        || !Array.isArray(o.resourceIds) || !o.resourceIds.length || new Set(o.resourceIds).size !== o.resourceIds.length
        || o.resourceIds.some((id:string) => !resources.get(id)?.bands.includes(o.band))) throw Error('Invalid toolkit offering')
    ids.add(o.id)
  }
  const seen = new Set<string>()
  for (const record of editorial.records) {
    const resource = resources.get(record?.resourceId)
    if (!resource || seen.has(resource.id) || record.tool !== resource.kind
        || !['pending','blocked'].includes(record.approval) || !text(record.review)
        || !Number.isInteger(record.minutes) || record.minutes < 1 || record.minutes > 120
        || !Array.isArray(record.materials) || !record.materials.every(text) || !text(record.facilitation)
        || (record.nextIds !== undefined && (!Array.isArray(record.nextIds)
          || new Set(record.nextIds).size !== record.nextIds.length
          || record.nextIds.some(id => !resources.has(id) || id === resource.id)))
        || (record.library !== undefined && (!record.library || !libraryMedia.includes(record.library.medium) || ![record.library.creator,record.library.identifier,record.library.culturalContext,record.library.purpose,record.library.readiness,record.library.accessRoute,record.library.availabilityChecked,record.library.permittedUse,record.library.accessibleAlternative,record.library.introduction].every(text) || !/^\d{4}-\d{2}-\d{2}$/.test(record.library.availabilityChecked) || record.joy !== undefined))
        || (record.livingBook !== undefined && (typeof record.livingBook !== 'boolean' || resource.kind !== 'read'))
        || (record.conceptualBridge !== undefined && (!record.conceptualBridge || resource.rights !== 'original' || ![record.conceptualBridge.id,record.conceptualBridge.target,record.conceptualBridge.familiarSource,record.conceptualBridge.sharedRelationship,record.conceptualBridge.limitation,record.conceptualBridge.source].every(text) || !https(record.conceptualBridge.source)))
        || (record.discovery !== undefined && (!record.discovery || resource.rights !== 'original' || ![record.discovery.question,record.discovery.representation,record.discovery.prerequisite,record.discovery.modelLimit,record.discovery.invitation,record.discovery.source].every(text) || !https(record.discovery.source)))
        || (record.conceptualDepth !== undefined && (!['experiential','descriptive','relational','mechanistic','formal','foundational'].includes(record.conceptualDepth) || resource.rights !== 'original' || (!record.knowledge && !record.claims?.length)))
        || (record.knowledgeMode !== undefined && !['stable','current-affairs'].includes(record.knowledgeMode))
        || (record.claimRevisions !== undefined && record.claims === undefined)
        || (record.claims !== undefined && (revisionHistory(record.claims,record.claimRevisions??[]).kind !== 'valid' || resource.rights !== 'original'))
        || (record.knowledge !== undefined && !text(record.knowledge))
        || (record.connections !== undefined && (!Array.isArray(record.connections) || !record.connections.every(text)))
        || (record.curriculum !== undefined && (!Array.isArray(record.curriculum)
          || record.curriculum.some(entry => !entry || ![entry.pathway,entry.connection,entry.source].every(text))
          || new Set(record.curriculum.map(entry => entry.pathway)).size !== record.curriculum.length))
        || (record.joy !== undefined && (!validJoy(record.joy) || resource.rights !== 'original'))
        || !validGuidance(record.guidance) || !text(record.safety) || (record.followUp !== undefined && !text(record.followUp))
        || !['any-suitable-stage','later-only'].includes(record.entry)
        || (resource.kind === 'project' && record.entry !== 'later-only')) throw Error('Invalid toolkit editorial detail')
    seen.add(resource.id)
  }
  const linked = new Set(pack.offerings.flatMap(o => o.resourceIds ?? []))
  if (seen.size !== resources.size || linked.size !== resources.size) throw Error('Missing toolkit resource metadata or offering link')
  return snapshot
}

// Called by the offline signed-review verifier after checking exact source bytes and reviewer trust.
export function adaptToolkitRelease(snapshot: Staging, approvedIds: readonly string[], evidence:Record<string,Evidence>): Pack {
  const pending = new Set(approvedIds)
  const resources:Resource[] = []
  for (const resource of snapshot.pack.resources) {
    if (!pending.delete(resource.id)) continue
    const record = snapshot.editorial.records.find(r => r.resourceId === resource.id)!
    const proof = Object.hasOwn(evidence ?? {},resource.id) ? evidence[resource.id] : undefined
    if (record.approval === 'blocked' || !proof || ![proof.source,proof.rights,proof.safety,proof.access].every(text)
        || resource.rights === 'unknown' || (resource.rights === 'link-only' && !resource.href)
        || (resource.kind === 'online' && !resource.href)) throw Error('Toolkit resource is blocked or lacks review evidence: ' + resource.id)
    // Civic content remains blocked until dedicated signed provenance review exists.
    if (record.knowledgeMode === 'current-affairs' || record.claims?.some(c => 'civic' in c)) throw Error('Civic release requires dedicated provenance review: ' + resource.id)
    const {minutes,materials,facilitation,safety,followUp,entry,guidance,nextIds,livingBook,knowledge,connections,curriculum,joy,discovery,claims,claimRevisions,conceptualBridge,library,knowledgeMode,conceptualDepth} = record
    const {id,title,kind,source,href,language,bands,rights,instruction} = resource
    resources.push({id,title,kind,source,href,language,bands,rights,instruction,
      status:'approved',safe:true,detail:{knowledgeMode,conceptualDepth,minutes,materials,facilitation,safety,followUp,entry,nextIds,livingBook,knowledge,connections,
      ...(library && {library:{medium:library.medium,creator:library.creator,identifier:library.identifier,culturalContext:library.culturalContext,purpose:library.purpose,readiness:library.readiness,accessRoute:library.accessRoute,availabilityChecked:library.availabilityChecked,permittedUse:library.permittedUse,accessibleAlternative:library.accessibleAlternative,introduction:library.introduction}}),
      ...(conceptualBridge && {conceptualBridge:{id:conceptualBridge.id,target:conceptualBridge.target,familiarSource:conceptualBridge.familiarSource,sharedRelationship:conceptualBridge.sharedRelationship,limitation:conceptualBridge.limitation,source:conceptualBridge.source}}),
      ...(claimRevisions && {claimRevisions:claimRevisions.map(r=>({previousId:r.previousId,replacementId:r.replacementId,reason:r.reason,kind:r.kind,source:r.source,date:r.date}))}),
      ...(claims && {claims:claims.map(c=>({id:c.id,kind:c.kind,text:c.text,scope:c.scope,basis:c.basis,source:c.source,version:c.version,limitation:c.limitation,supersedes:c.supersedes,perspectives:c.perspectives?.map(p=>({position:p.position,basis:p.basis,source:p.source}))}))}),
      ...(discovery && {discovery:{question:discovery.question,representation:discovery.representation,prerequisite:discovery.prerequisite,modelLimit:discovery.modelLimit,invitation:discovery.invitation,source:discovery.source}}),
      ...(joy && {joy:{mode:joy.mode,purpose:joy.purpose,fictional:joy.fictional,factualNote:joy.factualNote,culturalContext:joy.culturalContext,accessibleAlternative:joy.accessibleAlternative}}),
      curriculum:curriculum?.map(({pathway,connection,source}) => ({pathway,connection,source})),...(guidance && {guidance:{practice:guidance.practice,before:guidance.before,
        during:guidance.during,after:guidance.after,deeper:guidance.deeper,
        vocabulary:guidance.vocabulary?.map(({word,meaning,example}) => ({word,meaning,example}))}})}})
  }
  const released = new Set(resources.map(r => r.id))
  const offerings:Offering[] = []
  for (const offering of snapshot.pack.offerings) {
    if (!pending.delete(offering.id)) continue
    const resourceIds = offering.resourceIds?.filter(id => released.has(id)) ?? []
    if (resourceIds.length) {
      const {id,conceptId,band,provision,depth,target,terms,source} = offering
      offerings.push({id,conceptId,band,provision,depth,target,terms,source,status:'approved',resourceIds})
    }
  }
  const linked = new Set(offerings.flatMap(o => o.resourceIds ?? []))
  if (pending.size || !offerings.length || linked.size !== resources.length) throw Error('Unknown or unlinked toolkit approval')
  return {version:snapshot.pack.version,offerings,resources:resources.map(resource => ({
    ...resource,detail:{...resource.detail!,nextIds:resource.detail?.nextIds?.filter(id => released.has(id))},
  }))}
}
