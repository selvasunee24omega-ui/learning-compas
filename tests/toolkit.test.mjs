import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {composeEncounter,isEveningSky} from '../.inquiry-test/encounter.js'
import {stageToolkit} from '../.inquiry-test/toolkit-release.js'
import {verifiedCandidate,verifyRollback} from '../scripts/editorial-release.mjs'
import {signToolkit,toolkitFixture} from './toolkit-fixture.mjs'

const staged = JSON.parse(readFileSync(new URL('../content/staging/gic-001-resource-pack.json',import.meta.url)))
const stance = {words:'Last month we could still see the football players at six. Now it is dark by then. Is it winter?',kind:'observation',moments:[]}

test('GIC-001 recognizes daylight comparisons and original observation details, with unrelated controls', () => {
  assert.equal(composeEncounter(stance).invitation.id,'gic-001-notice')
  for (const words of [
    'After dinner yesterday it was already too dark to see the houses.',
    'At 6 pm she says the playground is darker than it was weeks ago.',
    'They couldn’t see the players by six today.',
  ]) assert.equal(isEveningSky(words),true,words)
  for (const words of ['I love football players','The black pencil is darker than the purple one','We had dinner at six','It is dark at noon']) {
    assert.equal(isEveningSky(words),false,words)
  }
  assert.equal(composeEncounter({...stance,words:'On our walk',sourceContext:stance.words}).eveningSky,true)
})

test('staged pack remains unavailable and structurally valid', () => {
  const {pack} = stageToolkit(staged)
  assert.equal(pack.resources.length,12)
  for (const kind of ['read','look','listen','online','experiment','creative','project']) {
    assert.deepEqual(composeEncounter({...stance,projectRequested:true},pack).toolkit(kind),[])
  }
  const invalid = structuredClone(staged)
  invalid.editorial.records[0].safety = ''
  assert.throws(() => stageToolkit(invalid), /detail/)
  invalid.pack.offerings[0].resourceIds.push('missing')
  assert.throws(() => stageToolkit(invalid), /offering/)
})

test('signed review needs trust, explicit evidence, and no blocked or unselected resource', () => {
  const {snapshot,evidence,offering} = toolkitFixture()
  const approved = [offering.id,'synthetic:experiment']
  const inputs = signToolkit(snapshot,approved,evidence)
  const result = verifiedCandidate(...inputs)
  assert.deepEqual(result.candidate.resources.map(r=>r.id),['synthetic:experiment'])
  assert.deepEqual(result.candidate.offerings[0].resourceIds,['synthetic:experiment'])
  assert.throws(() => verifiedCandidate(...inputs.slice(0,4)), /authorized/)
  assert.throws(() => verifiedCandidate(...signToolkit(snapshot,approved,{})), /lacks review evidence/)
  const blocked = structuredClone(staged)
  const id = 'gic-001:R02'
  assert.throws(() => verifiedCandidate(...signToolkit(blocked,[blocked.pack.offerings[0].id,id],
    {[id]:evidence['synthetic:experiment']})), /blocked/)
  assert.throws(() => verifyRollback(result.digest,result.body,inputs,new Set(['synthetic:experiment'])), /withdrawn/)
  assert.throws(() => verifyRollback(result.digest,result.body,inputs,new Set([offering.conceptId])), /withdrawn/)
  assert.throws(() => verifyRollback(result.digest,result.body+' ',inputs,new Set()), /does not match/)
  assert.equal(verifyRollback(result.digest,result.body,inputs,new Set()).version,'synthetic-only')
})

test('reviewed pathways can open the inquiry by choice, with readiness and safety precedence', () => {
  const {snapshot,evidence,ids} = toolkitFixture()
  const pack = verifiedCandidate(...signToolkit(snapshot,ids,evidence)).candidate
  for (const kind of ['experiment','read','look','listen','online','creative']) {
    const request = {...stance,requestedResourceId:'synthetic:'+kind}
    assert.equal(composeEncounter({...request,readyToTry:true},pack).invitation.id,'toolkit:synthetic:'+kind)
    assert.equal(composeEncounter(request,pack).invitation.id,'gic-001-notice')
  }
  assert.equal(composeEncounter({...stance,sourceContext:'We plan to climb over the railing.',
    requestedResourceId:'synthetic:experiment',readyToTry:true},pack).invitation.id,'safety')
  assert.equal(composeEncounter({...stance,intent:'explain',requestedResourceId:'synthetic:experiment',readyToTry:true},pack).invitation.id,'teach')
  assert.equal(composeEncounter({...stance,paused:true},pack).invitation,null)
})

test('projects are available only on request or after revisits and never become the focal invitation', () => {
  const {snapshot,evidence,ids} = toolkitFixture()
  const pack = verifiedCandidate(...signToolkit(snapshot,ids,evidence)).candidate
  const initial = composeEncounter(stance,pack)
  const project = {...stance,projectRequested:true,requestedResourceId:'synthetic:project',readyToTry:true}
  assert.equal(initial.toolkit('project').length,0)
  assert.equal(composeEncounter(project,pack).toolkit('project').length,1)
  assert.equal(composeEncounter(project,pack).invitation.id,'gic-001-notice')
  const moments = ['2026-11-24','2026-11-25'].map(recordedAt=>({invitation:initial.invitation,response:'We looked again.',recordedAt}))
  assert.equal(composeEncounter({...stance,moments},pack).toolkit('project').length,1)
})

test('GIC-003 paper-only topic remains available and a proposed ocean activity stays blocked', () => {
  const {snapshot,evidence,ids} = toolkitFixture({allCases:true})
  const pack = verifiedCandidate(...signToolkit(snapshot,ids,evidence)).candidate
  const input = {...stance,words:'We noticed plastic in the ocean and wondered how it got there.'}
  assert.deepEqual(composeEncounter(input,pack).toolkit('creative').map(r => r.id),['gic-003:path'])
  assert.equal(composeEncounter({...input,sourceContext:'I will swim into the ocean to collect it.'},pack).invitation.id,'safety')
})

test('GIC-007 signed paths exclude missing or withdrawn resources and retain optional connections', () => {
  const {snapshot,evidence,ids} = toolkitFixture({allCases:true})
  const invalid = structuredClone(snapshot)
  invalid.editorial.records.find(r => r.resourceId === 'gic-007:oil').nextIds = ['unknown-target']
  assert.throws(() => stageToolkit(invalid), /detail/)
  const selected = ids.filter(id => id !== 'gic-007:rock-book')
  const inputs = signToolkit(snapshot,selected,evidence)
  const result = verifiedCandidate(...inputs)
  const oil = result.candidate.resources.find(item => item.id === 'gic-007:oil')
  assert.deepEqual(oil.detail.nextIds,[])
  assert.ok(oil.detail.connections[0].includes('indirect evidence'))
  assert.throws(() => verifyRollback(result.digest,result.body,inputs,new Set(['gic-007:math'])), /withdrawn/)
})

import {releasedDiscovery} from '../.inquiry-test/question-led/representationDiscovery.js'
import {releasedBridge} from '../.inquiry-test/question-led/conceptualDepth.js'
import {trustedKnowledge,resourceKnowledge} from '../.inquiry-test/question-led/trustedKnowledge.js'
test('signed release preserves discovery, active claims and bounded bridges; drafts stay unavailable',()=>{
 const {snapshot,evidence,offering}=toolkitFixture()
 const id='synthetic:experiment',question='evening sky',source='https://example.org/fixture'
 const record=snapshot.editorial.records.find(r=>r.resourceId===id)
 const claim={id:'fixture:1',kind:'fact',text:'Old synthetic claim',scope:'Fixture only',basis:'Fixture',source,version:'1'}
 const replacement={...claim,id:'fixture:2',text:'Current synthetic claim',version:'2',supersedes:claim.id}
 Object.assign(record,{knowledge:'Legacy fixture',claims:[claim,replacement],claimRevisions:[{previousId:claim.id,replacementId:replacement.id,reason:'Fixture correction',kind:'correction',source,date:'2026-12-03'}],discovery:{question,representation:'Synthetic representation',prerequisite:'Synthetic foundation',modelLimit:'Synthetic limitation',invitation:'What might happen?',source},conceptualBridge:{id:'fixture:bridge',target:offering.conceptId,familiarSource:'fixture:familiar',sharedRelationship:'Synthetic relationship',limitation:'Synthetic limitation',source}})
 const draft=stageToolkit(snapshot).pack
 assert.equal(releasedDiscovery(question,draft,true).kind,'gap')
 assert.equal(releasedBridge(question,'6-9',['fixture:familiar'],draft,true),undefined)
 const pack=verifiedCandidate(...signToolkit(snapshot,[offering.id,id],evidence)).candidate
 assert.equal(releasedDiscovery(question,pack,true).kind,'discover')
 assert.equal(trustedKnowledge(question,pack,true).text,replacement.text)
 assert.equal(resourceKnowledge(pack.resources[0],pack,true).text,replacement.text)
 assert.equal(resourceKnowledge(pack.resources[0],null,true).kind,'gap')
 assert.equal(releasedBridge(question,'6-9',['fixture:familiar'],pack,true)?.id,'fixture:bridge')
 assert.equal(releasedBridge(question,'6-9',[],pack,true),undefined)
 for(const field of ['discovery','conceptualBridge','claimRevisions']){
  const invalid=structuredClone(snapshot)
  const r=invalid.editorial.records.find(r=>r.resourceId===id)
  if(field==='discovery')r.discovery.modelLimit=''
  if(field==='conceptualBridge')r.conceptualBridge.limitation=''
  if(field==='claimRevisions')r.claimRevisions=[]
  assert.throws(()=>stageToolkit(invalid),/detail/)
 }
})
