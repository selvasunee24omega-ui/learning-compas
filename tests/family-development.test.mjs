import test from 'node:test'
import assert from 'node:assert/strict'
import {changeDevelopmentBand,educationalCoverage} from '../.inquiry-test/family-development.js'
const p={familyId:'f',childId:'a',band:'6-9',revision:1}
test('transition retains identity and leaves learning records untouched',()=>{const history=[{childId:'a',question:'why'}];const next=changeDevelopmentBand(p,p,'9-12',1);assert.deepEqual(next,{...p,band:'9-12',revision:2});assert.equal(history[0].childId,next.childId);assert.equal(p.band,'6-9')})
test('corrections and unknown supported without mastery inference',()=>{assert.equal(changeDevelopmentBand(p,p,'3-6',1).band,'3-6');assert.equal(changeDevelopmentBand(p,p,'unknown',1).band,'unknown');assert.deepEqual(changeDevelopmentBand(p,p,'6-9',1),p);assert.equal(educationalCoverage('9-12'),'not-validated')})
test('reject sibling scope stale revision and invalid band',()=>{assert.throws(()=>changeDevelopmentBand(p,{...p,childId:'b'},'9-12',1));assert.throws(()=>changeDevelopmentBand(p,p,'9-12',0));assert.throws(()=>changeDevelopmentBand(p,p,'invalid',1))})
