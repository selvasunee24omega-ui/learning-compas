import test from 'node:test'
import assert from 'node:assert/strict'
import {parseEnvelope,isKnowledgeRequest,denyExternalConsent} from '../.inquiry-test/contracts/v1.js'
const request={question:'Synthetic question',locale:'en',band:'6-9',releaseVersion:'fixture',asOf:'2026-12-04'}
test('valid versioned request',()=>assert.deepEqual(parseEnvelope({version:1,payload:request},isKnowledgeRequest),{ok:true,value:{version:1,payload:request}}))
test('unsupported version fails closed',()=>assert.deepEqual(parseEnvelope({version:2,payload:request},isKnowledgeRequest),{ok:false,error:'unsupportedVersion'}))
test('malformed payloads fail closed',()=>{for(const payload of [null,[],{}, {...request,question:' '},{...request,asOf:'2026-02-30'}])assert.deepEqual(parseEnvelope({version:1,payload},isKnowledgeRequest),{ok:false,error:'invalid'})})
test('external transfer denied by default',async()=>{for(const scope of ['external-model','cloud-journal','analytics'])assert.deepEqual(await denyExternalConsent.authorize({scope,principalId:'synthetic',purpose:'fixture'}),{ok:true,value:{allowed:false}})})
