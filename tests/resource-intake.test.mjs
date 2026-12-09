import test from 'node:test'
import assert from 'node:assert/strict'
import {intakeResources} from '../.inquiry-test/retrieval/resource-intake.js'
import {reviewResource} from '../.inquiry-test/resource-editorial.js'
import {eligibleAsset} from '../.inquiry-test/resource-asset-policy.js'
const item={sourceHost:'example.test',url:'https://example.test/a',sourceUrl:'https://example.test/a',title:'Fixture',conceptId:'c',language:'en',workId:'w',editionId:'e',assetId:'a',revision:'1'}
const input={conceptId:'c',locale:'en',concepts:[{id:'c',domain:2,publicLabel:'Light'}],sources:[{host:'example.test',accessApproved:true,domains:[2]}],items:[item],cache:[],policyVersion:'1',now:10}
test('discovery to identity remains draft even after independent review',()=>{const x=intakeResources(input);assert.equal(x.identities.length,1);assert.equal(x.runtimeEligible,false);const r=reviewResource({id:'a',revision:'1',authorId:'editor',state:'draft'},{staffId:'reviewer',active:true,mfaVerified:true,expiresAt:20,roles:['reviewer']},10,['a','b','c','d','e']);assert.equal(r.state,'reviewed');assert.equal(eligibleAsset(undefined,{authenticated:false,resourceId:'a',asOf:'2026-12-09',commercial:false}),false)})
test('revoked source and conflicting identity fail closed',()=>{assert.equal(intakeResources({...input,sources:[]}).identities.length,0);assert.equal(intakeResources({...input,items:[item,{...item,assetId:'different'}]}).identities.length,0)})
