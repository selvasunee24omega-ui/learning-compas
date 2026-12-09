import test from 'node:test'
import assert from 'node:assert/strict'
import {consolidateCandidates,identityKey} from '../.inquiry-test/retrieval/resource-identity.js'
const r={workId:'work',editionId:'edition',assetId:'recording',sourceUrl:'https://example.test/item',revision:'1',conceptIds:['music']}
test('same asset revision supports multiple concepts without granting approval',()=>{const x=consolidateCandidates([r,{...r,conceptIds:['weather'],runtimeEligible:true}]);assert.equal(x.length,1);assert.deepEqual(x[0].conceptIds,['music','weather']);assert.equal(x[0].runtimeEligible,false)})
test('different recordings editions revisions remain separate',()=>{assert.equal(consolidateCandidates([r,{...r,assetId:'other'},{...r,editionId:'other'},{...r,revision:'2'}]).length,4);assert.equal(identityKey({...r,assetId:''}),null);assert.equal(identityKey({...r,sourceUrl:'http://example.test'}),null)})
