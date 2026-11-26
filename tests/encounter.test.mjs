import test from 'node:test'
import assert from 'node:assert/strict'
import {composeEncounter, eveningSkyKnowledge} from '../.inquiry-test/encounter.js'
import {sharedResources} from '../.inquiry-test/pedagogy.js'

const sky = {words:'The evening sky changed and the sunset moved.', kind:'observation', moments:[]}
test('GIC-001 observation without a question starts with one noticing', () => {
  const result = composeEncounter(sky)
  assert.equal(result.invitation.id, 'gic-001-notice')
  assert.match(eveningSkyKnowledge, /never look directly/)
  assert.deepEqual(result.matches, [])
})
test('expression can be chosen before, during or after a response', () => {
  const invitation = composeEncounter(sky).invitation
  for (const moments of [[], [{invitation,response:'The clouds turned pink.'}], [{invitation,response:'I changed my idea.'}]]) {
    assert.equal(composeEncounter({...sky,moments,intent:'express'}).invitation.id,'express')
  }
})
test('pause and direct explanation take separate paths', () => {
  assert.equal(composeEncounter({...sky,paused:true}).invitation,null)
  assert.equal(composeEncounter({...sky,intent:'explain'}).invitation.id,'teach')
})
test('new evidence about a hazard overrides parent choice', () => {
  const result = composeEncounter({...sky,intent:'express',moments:[{invitation:composeEncounter(sky).invitation,response:'I want to climb over the railing.'}]})
  assert.equal(result.invitation.id,'safety')
  assert.equal(result.parentNextStep,undefined)
  assert.deepEqual(result.matches,[])
})
test('approved synthetic resources require safe rights, kind, provenance, language and age', () => {
  const good = {id:'test:resource',title:'Synthetic example',source:'Fixture',href:'https://example.org/sky',
    kind:'online',language:'en',bands:['6-9'],status:'approved',safe:true,rights:'link-only'}
  const ids = [good,...[{status:'draft'},{safe:false},{href:'javascript:alert(1)'},{rights:'unknown'},{source:''},
    {bands:['9-12']},{language:'ta'}].map((change,index)=>({...good,...change,id:'test:'+index}))]
  const pack = {version:'synthetic',resources:ids,offerings:[{id:'case',conceptId:'test:sky',band:'6-9',
    provision:'discovery',depth:'meaning',target:'Compare skies',terms:['evening sky'],status:'approved',source:'Fixture',
    resourceIds:ids.map(resource=>resource.id)}]}
  const result = composeEncounter(sky, pack)
  assert.deepEqual(sharedResources(result.matches,pack,'online'),[good])
  assert.deepEqual(sharedResources(result.matches,pack,'listen'),[])
})
