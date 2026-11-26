import {createHash,generateKeyPairSync,sign} from 'node:crypto'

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

export function toolkitFixture() {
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
  const snapshot = {pack:{version:'synthetic-only',offerings:[offering],resources},editorial:{release:'blocked',
    records:resources.map(r => ({
      resourceId:r.id, tool:r.kind, minutes:5, materials:r.kind === 'experiment' ? ['paper card'] : [],
      review:'Synthetic fixture review', approval:'pending',
      entry:r.kind === 'project' ? 'later-only' : 'any-suitable-stage',
      facilitation:'Let the child choose a detail.', safety:'Stay indoors with an adult.',
      followUp:'Compare another detail if wanted.',
    }))}}
  const evidence = Object.fromEntries(resources.map(r => [r.id,
    {source:'Fixture',rights:'Fixture',safety:'Fixture',access:'Fixture'}]))
  return {snapshot,evidence,offering,ids:[offering.id,...resources.map(r => r.id)]}
}
