import { test } from 'node:test'
import assert from 'node:assert/strict'
import { composeEncounter } from '../.inquiry-test/encounter.js'
import { decide } from '../.inquiry-test/inquiry.js'
const blank = {words:'',moments:[]}
test('ordinary blank input still waits',()=>assert.equal(decide({text:'',ageBand:'6-9',readiness:'concrete',hazard:'unknown'}).invitation.id,'wait'))
test('explicit parent invitation needs no child words',()=>assert.equal(composeEncounter({...blank,parentNoticing:{lens:'pattern'}}).invitation.id,'notice-pattern'))
test('hazard overrides parent invitation',()=>assert.equal(composeEncounter({...blank,parentNoticing:{},sourceContext:'traffic'}).invitation.id,'safety'))
test('pause ends invitation',()=>assert.equal(composeEncounter({...blank,parentNoticing:{},paused:true}).invitation,null))
test('decline ends invitation',()=>assert.equal(composeEncounter({...blank,parentNoticing:{},feedback:{status:'declined',response:'',current:null}}).invitation,null))
test('inner noticing requires explicit parent permission to offer',()=>{assert.notEqual(composeEncounter({...blank,parentNoticing:{lens:'inner'}}).invitation.id,'notice-inner');assert.equal(composeEncounter({...blank,parentNoticing:{lens:'inner',allowInnerOffer:true}}).invitation.id,'notice-inner')})
test('skipped invitation is not repeated',()=>assert.notEqual(composeEncounter({...blank,parentNoticing:{},skipped:['notice-nearby']}).invitation.id,'notice-nearby'))

test('private offer is voluntary and does not require disclosure',()=>{const result=composeEncounter({...blank,parentNoticing:{lens:'inner',allowInnerOffer:true}});assert.match(result.invitation.prompt,/decline or keep playing/);assert.match(result.invitation.prompt,/Nothing needs to be shared or saved/);assert.equal(composeEncounter({...blank,parentNoticing:{lens:'inner',allowInnerOffer:true},paused:true}).invitation,null)})
