import test from 'node:test'
import assert from 'node:assert/strict'
import {relatedWonderIds} from '../.inquiry-test/question-led/continuityContext.js'
const index={version:'v1',locale:'en',asOf:'2026-12-08',entries:['atom','star'].map(conceptId=>({conceptId,resourceId:conceptId,aliases:[conceptId],band:'6-9',source:'fixture'}))}
const edge={from:'atom',to:'star',relation:'related',source:'fixture',status:'approved',releaseVersion:'v1'}
const link={questionId:'q1',conceptId:'star',familyId:'f1',childId:'c1',releaseVersion:'v1',parentConfirmed:true,archived:false}
const input={index,edges:[edge],links:[link],conceptId:'atom',band:'6-9',scope:{familyId:'f1',childId:'c1'},willing:true,parentRequested:true}
test('reviewed related concept returns only candidate identifier',()=>assert.deepEqual(relatedWonderIds(input),['q1']))
test('scope, consent, archive and version exclusions',()=>{for(const patch of [{childId:'c2'},{familyId:'f2'},{parentConfirmed:false},{archived:true},{releaseVersion:'old'}])assert.deepEqual(relatedWonderIds({...input,links:[{...link,...patch}]}),[])})
test('draft edges and absent request or scope fail closed',()=>{for(const patch of [{edges:[{...edge,status:'draft'}]},{scope:null},{willing:false},{parentRequested:false}])assert.deepEqual(relatedWonderIds({...input,...patch}),[])})

import {authorizedRelatedWonders} from '../.inquiry-test/question-led/continuityContext.js'
import {createFixtureRepository} from '../.inquiry-test/family-repository.js'
test('authorized recall respects deletion, consent and child switching',()=>{
 let allowed=true;let generation=1;
 const ctx={familyId:'f1',childId:'c1',generation:1};
 const repo=createFixtureRepository(()=>allowed,()=>generation);
 repo.write(ctx,{familyId:'f1',childId:'c1',id:'q1',revision:1,kind:'question',payload:{conceptId:'star',releaseVersion:'v1',parentConfirmed:true,archived:false}});
 const recall=()=>authorizedRelatedWonders(input,ctx,repo.read,()=>({...ctx,generation}));
 assert.deepEqual(recall(),['q1']);
 allowed=false;assert.throws(recall,/Access denied/);
 allowed=true;generation=2;assert.throws(recall,/Context mismatch/);
 generation=1;repo.remove(ctx,'q1',1);assert.deepEqual(recall(),[]);
 assert.throws(()=>authorizedRelatedWonders(input,ctx,()=>[],()=>({...ctx,childId:'c2'})),/Context mismatch/);
});
