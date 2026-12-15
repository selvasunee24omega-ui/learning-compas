import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {stageToolkit,adaptToolkitRelease} from '../.inquiry-test/toolkit-release.js'
import {responseResources} from '../.inquiry-test/question-led/responseResources.js'
const raw=JSON.parse(readFileSync(new URL('../content/llc63-food-texture.draft.json',import.meta.url),'utf8'))
test('food texture candidate conforms to staging schema and remains blocked',()=>{
 const staged=stageToolkit(raw)
 assert.equal(staged.pack.resources.length,11)
 assert.equal(staged.editorial.records.length,11)
 assert.ok(staged.editorial.records.every(r=>r.approval==='blocked'))
 assert.deepEqual(responseResources(staged.pack.offerings[0].terms[0],'6-9',staged.pack,true),{})
})
test('blocked candidate cannot be adapted even with synthetic evidence',()=>{
 const staged=stageToolkit(raw)
 const id=staged.pack.resources[0].id
 assert.throws(()=>adaptToolkitRelease(staged,[id,staged.pack.offerings[0].id],{[id]:{source:'test',rights:'test',safety:'test',access:'test'}}),/blocked/)
})
