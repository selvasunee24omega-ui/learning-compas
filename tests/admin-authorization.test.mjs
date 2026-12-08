import test from 'node:test'
import assert from 'node:assert/strict'
import {canAdminister} from '../.inquiry-test/admin-authorization.js'
const base={staffId:'staff-a',active:true,mfaVerified:true,expiresAt:200,now:100,roles:['administrator'],action:'staff.manage'}
test('least privilege and fail closed staff access',()=>{
 assert.equal(canAdminister(base),true)
 for(const patch of [{active:false},{mfaVerified:false},{expiresAt:100},{roles:[]},{roles:['support']},{action:'journal.read'},{action:'impersonate'},{roles:['__proto__']}])assert.equal(canAdminister({...base,...patch}),false)
})
test('independent review and release separation',()=>{
 const review={...base,roles:['reviewer'],action:'content.review'}
 assert.equal(canAdminister({...review,authorId:'staff-a'}),false)
 assert.equal(canAdminister({...review,authorId:'staff-b'}),true)
 const release={...base,roles:['release-manager'],action:'release.approve',authorId:'staff-b',reviewerId:'staff-c'}
 assert.equal(canAdminister(release),true)
 assert.equal(canAdminister({...release,reviewerId:'staff-b'}),false)
 assert.equal(canAdminister({...release,authorId:'staff-a'}),false)
})
