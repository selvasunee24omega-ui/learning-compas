import test from 'node:test'
import assert from 'node:assert/strict'
import {authorize} from '../.inquiry-test/family-authorization.js'
const session={accountId:'a',expiresAt:100,revoked:false},request={familyId:'f',childId:'c',operation:'read',purpose:'learning'},membership={accountId:'a',familyId:'f',active:true},child={id:'c',familyId:'f',active:true},grant={accountId:'a',familyId:'f',childId:'c',active:true,operations:['read','delete']},consent={familyId:'f',childId:'c',purpose:'learning',active:true}
const check=(s=session,r=request,m=membership,c=child,g=grant,p=consent,n=1)=>authorize(s,r,m,c,g,p,n)
test('authorized read only within granted scope',()=>{assert.equal(check(),true);assert.equal(check(session,{...request,childId:'sibling'}),false);assert.equal(check(session,{...request,familyId:'other'}),false);assert.equal(check(session,{...request,operation:'write'}),false)})
test('expired revoked and missing sessions denied',()=>{assert.equal(check(null),false);assert.equal(check({...session,revoked:true}),false);assert.equal(check(session,request,membership,child,grant,consent,100),false)})
test('withdrawn consent blocks processing but entitled deletion remains possible',()=>{assert.equal(check(session,request,membership,child,grant,null),false);assert.equal(check(session,{...request,operation:'delete'},membership,child,grant,null),true);assert.equal(check(session,{...request,operation:'delete'},membership,child,null,null),false)})
test('inactive membership or grant denied',()=>{assert.equal(check(session,request,{...membership,active:false}),false);assert.equal(check(session,request,membership,child,{...grant,active:false}),false)})
