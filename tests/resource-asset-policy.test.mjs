import test from 'node:test'
import assert from 'node:assert/strict'
import {eligibleAsset} from '../.inquiry-test/resource-asset-policy.js'
const p={resourceId:'fixture',work:'Fictional work',edition:'edition 1',asset:'asset 1',creator:'Fixture author',source:'https://example.test/source',locator:'https://example.test/asset',attribution:'Fixture credit',rightsEvidence:'Fixture evidence',mode:'reproduce',commercial:true,approved:true,expiresOn:'2027-01-01'}
const c={authenticated:true,resourceId:'fixture',asOf:'2026-12-08',commercial:true}
test('asset permission requires exact resource and authenticated review',()=>{assert.equal(eligibleAsset(p,c),true);for(const x of [{authenticated:false},{resourceId:'other'},{asOf:'2027-01-02'},{asOf:'2026-02-30'}])assert.equal(eligibleAsset(p,{...c,...x}),false)})
test('missing or invalid evidence fails closed',()=>{for(const x of [{approved:false},{commercial:false},{attribution:''},{rightsEvidence:''},{locator:'javascript:alert(1)'},{mode:'embed'},{expiresOn:'invalid'}])assert.equal(eligibleAsset({...p,...x},c),false);assert.equal(eligibleAsset(undefined,c),false)})
