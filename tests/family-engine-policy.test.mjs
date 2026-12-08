import test from 'node:test'
import assert from 'node:assert/strict'
import {projectEngineContext} from '../.inquiry-test/family-engine-policy.js'
const scope={familyId:'f',childId:'a'},s=(kind)=>({...scope,kind,conceptIds:['concept'],payload:'private'})
test('vocabulary excludes reflection and strips extra fields',()=>assert.deepEqual(projectEngineContext('vocabulary',scope,[s('reflection'),s('vocabulary')]),[{kind:'vocabulary',conceptIds:['concept']}]))
test('timeline excludes readiness and unrelated encounters',()=>assert.deepEqual(projectEngineContext('timeline',scope,[s('readiness'),s('encounter'),s('timeline')]),[{kind:'timeline',conceptIds:['concept']}]))
test('unknown engines and mixed child context denied',()=>{assert.throws(()=>projectEngineContext('unknown',scope,[]));assert.throws(()=>projectEngineContext('inquiry',scope,[{...s('question'),childId:'b'}]))})
