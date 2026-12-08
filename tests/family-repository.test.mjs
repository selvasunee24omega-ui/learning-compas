import test from 'node:test'
import assert from 'node:assert/strict'
import {createFixtureRepository} from '../.inquiry-test/family-repository.js'
const ctx=(childId,generation=1)=>({familyId:'f',childId,generation})
const record=(c,revision=1)=>({familyId:c.familyId,childId:c.childId,id:'same',kind:'journal',revision,payload:{note:c.childId}})
test('three children can use same record ID without mixing',()=>{const repo=createFixtureRepository(()=>true,()=>1);for(const id of ['a','b','c'])repo.write(ctx(id),record(ctx(id)));for(const id of ['a','b','c'])assert.deepEqual(repo.read(ctx(id)),[record(ctx(id))]);repo.remove(ctx('a'),'same',1);assert.equal(repo.read(ctx('a')).length,0);assert.equal(repo.read(ctx('b')).length,1)})
test('scope mismatch and denied operations fail closed',()=>{const repo=createFixtureRepository((s,o)=>s.childId==='a'&&o!=='export',()=>1);assert.throws(()=>repo.write(ctx('a'),record(ctx('b'))));assert.throws(()=>repo.read(ctx('b')));assert.throws(()=>repo.export(ctx('a')))})
test('stale generation and revision rejected; reads are copies',()=>{let g=1;const repo=createFixtureRepository(()=>true,()=>g);repo.write(ctx('a'),record(ctx('a')));assert.throws(()=>repo.write(ctx('a'),record(ctx('a'))));repo.read(ctx('a'))[0].payload.note='changed';assert.equal(repo.read(ctx('a'))[0].payload.note,'a');g=2;assert.throws(()=>repo.read(ctx('a')));assert.throws(()=>repo.write(ctx('a'),record(ctx('a'),2)));assert.equal(repo.read(ctx('a',2)).length,1)})
