import {createHash,generateKeyPairSync,sign} from 'node:crypto'
import {readFileSync} from 'node:fs'

export const hash = bytes => createHash('sha256').update(bytes).digest('hex')
export function signToolkit(snapshot, approvedIds, resourceEvidence) {
  const bytes = Buffer.from(JSON.stringify(snapshot))
  const {privateKey,publicKey} = generateKeyPairSync('ed25519')
  const key = publicKey.export({type:'spki',format:'pem'})
  const review = Buffer.from(JSON.stringify({
    snapshotSha256:hash(bytes), approvedIds, resourceEvidence, reviewer:'Synthetic test key', rationale:'Test fixture only',
  }))
  return [bytes,review,key,sign(null,review,privateKey),hash(key)]
}

export function toolkitFixture({allCases=false} = {}) {
  const kinds = ['read','look','listen','online','experiment','creative','project']
  const resources = kinds.map(kind => ({
    id:'synthetic:' + kind, title:'Synthetic ' + kind, kind, source:'Synthetic educational fixture',
    language:'en', bands:['6-9'], status:'draft', safe:false,
    rights:kind === 'online' ? 'link-only' : 'original',
    ...(kind === 'online' && {href:'https://example.org/fixture'}),
    instruction:'Share one detail together.',
  }))
  resources.push({...resources.find(r => r.kind === 'experiment'),id:'synthetic:experiment-2',title:'Synthetic second experiment'})
  const offering = {id:'synthetic:offering',conceptId:'gic-001:seasonal-daylight',band:'6-9',
    provision:'discovery',depth:'meaning',target:'Compare daylight',terms:['evening sky'],status:'draft',
    source:'Synthetic educational fixture',resourceIds:resources.map(r => r.id)}
  // Isolated test titles and evidence, with the GIC-001 guidance under test.
  const gicRecords = JSON.parse(readFileSync(new URL('../content/staging/gic-001-resource-pack.json', import.meta.url))).editorial.records
  const guidanceFor = {read:0,look:2,listen:5,experiment:6,creative:8,online:10,project:11}
  const snapshot = {pack:{version:'synthetic-only',offerings:[offering],resources},editorial:{release:'blocked',
    records:resources.map(r => ({
      resourceId:r.id, tool:r.kind, minutes:5, materials:r.kind === 'experiment' ? ['paper card'] : [],
      review:'Synthetic fixture review', approval:'pending',
      entry:r.kind === 'project' ? 'later-only' : 'any-suitable-stage',
      facilitation:'Let the child choose a detail.', safety:'Stay indoors with an adult.',
      followUp:'Compare another detail if wanted.',
      livingBook:r.kind === 'read' ? true : undefined,
      guidance:gicRecords[guidanceFor[r.kind]].guidance,
    }))}}
  if (allCases) {
    const otherCases = JSON.parse(readFileSync(new URL('../content/staging/gic-002-to-007-resource-pack.json',import.meta.url)))
    snapshot.pack.offerings.push(...otherCases.pack.offerings)
    resources.push(...otherCases.pack.resources)
    snapshot.editorial.records.push(...otherCases.editorial.records)
  }
  const evidence = Object.fromEntries(resources.map(r => [r.id,
    {source:'Fixture',rights:'Fixture',safety:'Fixture',access:'Fixture'}]))
  return {snapshot,evidence,offering,ids:[...snapshot.pack.offerings.map(item=>item.id),...resources.map(r => r.id)]}
}
