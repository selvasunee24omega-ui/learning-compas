import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {stageExpressions} from '../.inquiry-test/expression-release.js'
import {selectExpression} from '../.inquiry-test/expression.js'
const raw=JSON.parse(readFileSync(new URL('../content/llc63-food-texture.expressions.draft.json',import.meta.url),'utf8'))
test('seven distinct registry forms stage without runtime eligibility',()=>{
 const staged=stageExpressions(raw)
 assert.equal(new Set(staged.map(s=>s.form)).size,7)
 assert.equal(selectExpression({mode:'discover',contextTags:['llc63:food-texture:concept'],availableMaterials:[]},staged),null)
})
