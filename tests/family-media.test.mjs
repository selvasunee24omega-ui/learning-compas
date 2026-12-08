import test from 'node:test'
import assert from 'node:assert/strict'
import {validateMediaCompletion} from '../.inquiry-test/family-media.js'
test('media completion remains bound to original child and generation',()=>{
 const c={familyId:'f',childId:'a',generation:1},r={...c,objectId:'o',recordId:'r',expiresAt:100,maxBytes:1000,mime:'image/png'},a={bytes:100,mime:'image/png'}
 assert.equal(validateMediaCompletion(r,c,a,1).childId,'a')
 for(const s of [{...c,childId:'b'},{...c,familyId:'g'},{...c,generation:2}])assert.throws(()=>validateMediaCompletion(r,s,a,1))
 assert.throws(()=>validateMediaCompletion(r,c,a,100))
 assert.throws(()=>validateMediaCompletion(r,c,{...a,bytes:1001},1))
 assert.throws(()=>validateMediaCompletion(r,c,{...a,mime:'text/html'},1))
})
