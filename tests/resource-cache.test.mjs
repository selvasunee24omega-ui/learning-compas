import test from 'node:test'
import assert from 'node:assert/strict'
import {cachedCandidates} from '../.inquiry-test/retrieval/resource-cache.js'
const key={conceptId:'fixture',host:'example.test',locale:'en',policyVersion:'1'}
const e={...key,checkedAt:100,expiresAt:200,candidateIds:['a','a','b']}
test('fresh metadata reused only with current access permission',()=>{assert.deepEqual(cachedCandidates([e],key,150,true),['a','b']);assert.equal(cachedCandidates([e],key,150,false),null);assert.equal(cachedCandidates([e],key,200,true),null);assert.equal(cachedCandidates([e],{...key,policyVersion:'2'},150,true),null)})
test('ambiguous or invalid cache entries fail closed',()=>{assert.equal(cachedCandidates([e,e],key,150,true),null);assert.equal(cachedCandidates([e],key,99,true),null);assert.equal(cachedCandidates([{...e,expiresAt:90000000}],key,150,true),null)})
