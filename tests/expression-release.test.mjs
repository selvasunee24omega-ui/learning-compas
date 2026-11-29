import {test} from 'node:test'
import assert from 'node:assert/strict'
import {stageExpressions,adaptExpressionRelease} from '../.inquiry-test/expression-release.js'
const draft={id:'fixture',form:'sound-9',tags:['story'],materials:[],ageBand:'6-9',review:'draft',prompt:'Try tapping.',reason:'Synthetic fixture',source:'test only'}
const evidence={fixture:{source:'fixture',rights:'fixture',safety:'fixture',access:'fixture'}}
test('release requires explicit approval and evidence',()=>{assert.deepEqual(adaptExpressionRelease([draft],[],{}),[]);assert.throws(()=>adaptExpressionRelease([draft],['fixture'],{}));assert.equal(adaptExpressionRelease([draft],['fixture'],evidence)[0].review,'approved')})
test('invalid and duplicate records rejected',()=>{assert.throws(()=>stageExpressions([draft,draft]));assert.throws(()=>stageExpressions([{...draft,review:'approved'}]));assert.throws(()=>stageExpressions([{...draft,form:'unknown'}]));assert.throws(()=>adaptExpressionRelease([draft],['unknown'],evidence));assert.throws(()=>adaptExpressionRelease([draft],['fixture','fixture'],evidence))})
