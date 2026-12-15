import test from 'node:test'
import assert from 'node:assert/strict'
import {reviewResource,withdrawResource} from '../.inquiry-test/resource-editorial.js'
const r={id:'r',revision:'1',authorId:'a',state:'draft'}
const s={staffId:'b',active:true,mfaVerified:true,expiresAt:100,roles:['reviewer']}
const e=['accuracy','rights','development','safety','accessibility']
test('independent review requires five evidence references and current staff permission',()=>{assert.equal(reviewResource(r,s,1,e)?.state,'reviewed');assert.equal(reviewResource(r,{...s,staffId:'a'},1,e),null);assert.equal(reviewResource(r,s,1,e.slice(1)),null);assert.equal(reviewResource(r,s,100,e),null)})
test('withdrawal requires safety role and cannot be reviewed back into availability',()=>{assert.equal(withdrawResource(r,s,1),null);const w=withdrawResource(r,{...s,roles:['privacy-safety']},1);assert.equal(w.state,'withdrawn');assert.equal(reviewResource(w,s,1,e),null)})
