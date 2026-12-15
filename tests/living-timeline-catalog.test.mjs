import test from 'node:test'
import assert from 'node:assert/strict'
import {stageTimelineCatalog} from '../.inquiry-test/living-timeline-catalog.js'
const knowledge={schemaVersion:1,version:'fixture-v1',source:'synthetic',concepts:[{id:'c',label:'Concept',candidateCanonical:'c',aliasStatus:'retain',status:'approved',sourceRow:'fixture'}],offerings:[],edges:[]}
const event={id:'e',revision:'1',title:'Fictional event',domain:'Science',domains:['Science','History'],conceptIds:['c'],source:'synthetic',start:1,end:null,label:'1 CE',precision:'year',status:'draft'}
const catalog={schemaVersion:1,knowledgeVersion:'fixture-v1',events:[event]}
test('stage cross-disciplinary draft without granting release',()=>{const result=stageTimelineCatalog(catalog,knowledge);assert.deepEqual(result,catalog);assert.notEqual(result,catalog);assert.equal(result.events[0].reviewed,undefined)})
test('reject wrong version, duplicates and dangling concepts',()=>{for(const c of [{...catalog,knowledgeVersion:'wrong'},{...catalog,events:[event,event]},{...catalog,events:[{...event,conceptIds:['missing']}]}])assert.throws(()=>stageTimelineCatalog(c,knowledge))})
test('reject invalid dates and approved event linked to draft concept',()=>{assert.throws(()=>stageTimelineCatalog({...catalog,events:[{...event,start:NaN}]},knowledge));assert.throws(()=>stageTimelineCatalog({...catalog,events:[{...event,status:'approved'}]},{...knowledge,concepts:[{...knowledge.concepts[0],status:'draft'}]}))})
