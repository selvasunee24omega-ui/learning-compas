// Run only against a manually started isolated local Supabase stack.
// Requires a synthetic confirmed account and local public key; never logs credentials.
import assert from 'node:assert/strict'
import {localProviderIdentity} from '../.inquiry-test/local-provider-identity.js'
const {LLC_LOCAL_AUTH_ORIGIN:origin,LLC_LOCAL_PUBLIC_KEY:key,LLC_FIXTURE_EMAIL:email,LLC_FIXTURE_PASSWORD:password}=process.env
assert.ok(origin&&key&&email&&password,'Missing local fixture configuration')
assert.match(email,/@example\.test$/,'Synthetic example.test email required')
const provider=localProviderIdentity(origin,key)
const response=await fetch(provider.issuer+'/token?grant_type=password',{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({email,password}),redirect:'error',signal:AbortSignal.timeout(5000)})
assert.equal(response.status,200,'Local fixture login failed')
const session=await response.json()
assert.ok(typeof session.access_token==='string','Missing access token')
const identity=await provider.verifyWithProvider(session.access_token)
assert.ok(identity&&identity.subject===session.user?.id,'Provider identity mismatch')
assert.equal(await provider.verifyWithProvider('invalid-fixture-token'),null)
console.log('Local synthetic password login and provider identity smoke passed')
