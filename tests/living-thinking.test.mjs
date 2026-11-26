import test from 'node:test'
import assert from 'node:assert/strict'
import {composeEncounter,routines} from '../.inquiry-test/encounter.js'
import {practices} from '../.inquiry-test/thinking-practices.js'
import {stageToolkit} from '../.inquiry-test/toolkit-release.js'
import {verifiedCandidate} from '../scripts/editorial-release.mjs'
import {signToolkit,toolkitFixture} from './toolkit-fixture.mjs'

const context = {words:'We could see the players at six last month. Now it is dark. She thinks the Sun feels cold in winter.',moments:[]}
test('Living Thinking has 11 stable practice IDs and original route labels', () => {
  assert.equal(Object.keys(practices).length,11)
  assert.equal(routines.noticing.title,'Notice Anew')
  assert.equal(routines.viewpoints.title,'Through Other Eyes')
})

test('only signed experience guidance and vocabulary are projected', () => {
  const {snapshot,evidence,offering} = toolkitFixture()
  assert.throws(() => {
    const malformed = structuredClone(snapshot)
    malformed.editorial.records[0].guidance.practice = 'unregistered'
    stageToolkit(malformed)
  },/editorial detail/)
  assert.throws(() => {
    const malformed = structuredClone(snapshot)
    malformed.editorial.records[0].guidance.vocabulary[0].example = ''
    stageToolkit(malformed)
  },/editorial detail/)
  const signed = verifiedCandidate(...signToolkit(snapshot,[offering.id,'synthetic:look'],evidence)).candidate
  assert.equal(signed.resources[0].detail.guidance.vocabulary[0].word,'muted')
  assert.equal(composeEncounter(context,signed).toolkit('listen').length,0)
  assert.equal(composeEncounter(context).toolkit('look').length,0)
})

test('resource feedback preserves unknown engagement and only uses reported observations to adapt', () => {
  const current = composeEncounter(context).invitation
  const react = (status,response = '') => composeEncounter({...context,feedback:{status,response,current}}).invitation
  assert.deepEqual(react('still'),current)
  assert.deepEqual(react('explored'),current)
  assert.equal(react('noticed','My socks have a blue stripe.').id,'think-clarify')
  assert.equal(react('noticed','Can you just tell me why?').id,'teach')
  assert.equal(react('declined'),null)
})
