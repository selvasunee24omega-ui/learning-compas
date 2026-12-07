import {test} from 'node:test'
import assert from 'node:assert/strict'
import {responseResources} from '../.inquiry-test/question-led/responseResources.js'

const question='Why does the same batter make different textures?'
const resource=(id,kind,detail={},overrides={})=>({id,kind,title:id,language:'en',bands:['6-9'],status:'approved',rights:'original',safe:true,source:'Synthetic test only',instruction:'Optional',detail:{entry:'any-suitable-stage',minutes:5,materials:[],facilitation:'Optional',safety:'Adult handles heat',...detail},...overrides})
const resources=[
 resource('visual','look'),resource('experiment','experiment'),resource('project','project'),resource('story','read',{joy:{mode:'story'}}),
 resource('expression','creative'),resource('book','read',{livingBook:true}),
 resource('depth','read',{knowledge:'Synthetic explanation',guidance:{vocabulary:[{word:'steam'}]},connections:['heat']}),
 resource('draft','creative',{}, {status:'draft'}),resource('unsafe','experiment',{}, {safe:false}),
 resource('later','project',{entry:'later-only'}),resource('badlink','online',{}, {href:'http://example.org'}),
 resource('unknown-rights','read',{}, {rights:'unknown'}),resource('other-band','look',{}, {bands:['9-12']}),
 resource('unlinked','creative')
]
const offering={id:'fixture',conceptId:'fixture:food',band:'6-9',status:'approved',terms:[question],resourceIds:resources.filter(r=>r.id!=='unlinked').map(r=>r.id)}
const pack={version:'synthetic',offerings:[offering],resources}
test('selects relevant reviewed resources across categories without exposing excluded items',()=>{
 const result=responseResources(question,'6-9',pack,true)
 assert.deepEqual(result,{representation:['visual'],practical:['experiment','project'],library:['book'],parentDepth:['depth'],vocabulary:['depth'],connections:['depth']})
})
test('pause, missing release, unknown band and unmatched question yield no enrichment',()=>{
 for(const args of [[question,'6-9',pack,false],[question,'6-9',null,true],[question,'unknown',pack,true],['Unrelated question','6-9',pack,true]]) assert.deepEqual(responseResources(...args),{})
})
test('ambiguous concepts fail closed; duplicate links do not duplicate results',()=>{
 assert.deepEqual(responseResources(question,'6-9',{...pack,offerings:[offering,{...offering,conceptId:'other'}]},true),{})
 assert.deepEqual(responseResources(question,'6-9',{...pack,offerings:[offering,{...offering,id:'duplicate'}]},true),responseResources(question,'6-9',pack,true))
})

test('observations reorder eligible resources without changing membership or matching unrelated questions',()=>{
 const baseline=responseResources(question,'6-9',pack,true)
 const contextual=responseResources(question,'6-9',pack,true,['project'])
 assert.deepEqual(contextual.practical,['project','experiment'])
 assert.deepEqual({...contextual,practical:[...contextual.practical].sort()},{...baseline,practical:[...baseline.practical].sort()})
 assert.deepEqual(responseResources('Unrelated question','6-9',pack,true,['project']),{})
 assert.deepEqual(responseResources(question,'6-9',pack,false,['project']),{})
})
