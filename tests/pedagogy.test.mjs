import test from 'node:test'
import assert from 'node:assert/strict'
import {enrich,retrieve,pilotPack,classify} from '../.inquiry-test/pedagogy.js'
const ctx={text:'equal groups',ageBand:'6-9',readiness:'concrete',hazard:'unknown'}
const pack={...pilotPack,offerings:pilotPack.offerings.map(o=>({...o,status:'approved'})),resources:pilotPack.resources.map(r=>({...r,status:'approved'}))}
test('draft never retrieved',()=>assert.deepEqual(enrich(ctx).matches,[]))
test('approved synthetic fixture matches foundation and resource',()=>{const m=enrich(ctx,pack).matches;assert.equal(m.length,1);assert.equal(m[0].offering.conceptId,'math:N41');assert.equal(m[0].resource.id,'pilot:draw-groups')})
test('wrong age excluded',()=>assert.equal(retrieve({...ctx,ageBand:'9-12'},pack).length,0))
test('unknown readiness excluded',()=>assert.equal(retrieve({...ctx,readiness:'unknown'},pack).length,0))
test('unsafe resource excluded',()=>assert.equal(retrieve(ctx,{...pack,resources:pack.resources.map(r=>({...r,safe:false}))})[0].resource,undefined))
test('language mismatch excluded',()=>assert.equal(retrieve(ctx,pack,'ta')[0].resource,undefined))
test('hazard blocks retrieval even directly',()=>assert.equal(retrieve({...ctx,hazard:'present'},pack).length,0))
test('reflection stays private',()=>{const d=enrich({...ctx,intent:'reflect',reflectionConsent:true},pack);assert.equal(d.dimension,'self');assert.equal(d.canRecord,false);assert.equal(d.matches.length,0)})
test('discovery requires reasoning readiness',()=>{assert.equal(retrieve({...ctx,text:'birds'},pack).length,0);assert.equal(retrieve({...ctx,text:'birds',readiness:'abstract'},pack)[0].offering.provision,'discovery')})
test('explicit explanation overrides classification',()=>assert.equal(enrich({...ctx,text:'Why birds?',intent:'explain'}).invitation.id,'teach'))
test('comparison classification',()=>assert.equal(classify('Compare these shapes'),'compare'))
test('developmental variants differ',()=>assert.notEqual(enrich({...ctx,ageBand:'3-6'}).invitation.prompt,enrich(ctx).invitation.prompt))
test('no substring match',()=>assert.equal(retrieve({...ctx,text:'fractional'},pack).length,0))
test('wait suppresses knowledge',()=>assert.equal(enrich({...ctx,intent:'wait'},pack).matches.length,0))
