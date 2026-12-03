import test from 'node:test'
import assert from 'node:assert/strict'
import {releasedDiscovery} from '../.inquiry-test/question-led/representationDiscovery.js'
import {adaptiveDecision} from '../.inquiry-test/question-led/adaptiveDecision.js'
import {understandingCompass} from '../.inquiry-test/question-led/understandingCompass.js'
const question='How does hydrogen become helium?'
const discovery={question,representation:'Compare two atomic models.',prerequisite:'Atoms contain particles.',modelLimit:'Neutral atoms are not solar plasma.',invitation:'What might happen?',source:'https://science.nasa.gov/sun/'}
const resource={id:'r',status:'approved',safe:true,rights:'original',language:'en',bands:['6-9'],source:discovery.source,detail:{discovery,knowledge:'Fusion involves nuclei.'}}
const pack={version:'synthetic-test',resources:[resource],offerings:[{status:'approved',conceptId:'test:sun',band:'6-9',terms:[question],resourceIds:['r']}]}
const input={question,context:{text:question,ageBand:'6-9',readiness:'concrete',hazard:'none-reported',intent:'explain'},willing:true,evidence:[],verified:pack}
test('discovery excludes the conclusion and permits switching to explanation',()=>{
 const a=adaptiveDecision({...input,explorationChoice:'explore'})
 assert.equal(a.kind,'discover')
 assert.equal(a.representation,discovery.representation)
 assert.equal(a.knowledge,undefined)
 assert.equal(adaptiveDecision({...input,explorationChoice:'explain'}).kind,'explain')
})
test('unavailable, draft, ambiguous and incomplete representations fail closed',()=>{
 assert.equal(releasedDiscovery(question,null,true).kind,'gap')
 for(const r of [{...resource,status:'draft'},{...resource,safe:false},{...resource,detail:{discovery:{...discovery,modelLimit:''}}}]) assert.equal(releasedDiscovery(question,{...pack,resources:[r]},true).kind,'gap')
 assert.equal(releasedDiscovery(question,{...pack,resources:[resource,resource]},true).kind,'gap')
})
test('pause and safety override discovery',()=>{
 assert.equal(adaptiveDecision({...input,willing:false,explorationChoice:'explore'}).kind,'pause')
 assert.equal(adaptiveDecision({...input,context:{...input.context,hazard:'present'},explorationChoice:'explore'}).kind,'safety')
})
test('hypothesis preserved without mastery inference',()=>{
 const words='Two hydrogens make helium.'
 const result=understandingCompass([{words,kind:'hypothesis'}],true)
 assert.equal(result.recorded[0].words,words)
 assert.equal(result.kind,'context-specific')
 assert.equal(understandingCompass([],true).kind,'not-observed')
})

test('cross-case discovery routing with synthetic reviewed fixtures',()=>{
 const cases=[
 ['evening-sky','Why is it dark earlier?','Compare sunset observations.'],
 ['egg-quiet','What happens inside an egg?','Compare development-stage models.'],
 ['olive-ridley','Why do turtles return to beaches?','Compare nesting and migration observations.'],
 ['ants','How do ants carry loads?','Compare body and load sizes.'],
 ['migratory-birds','Why do birds migrate?','Compare seasonal maps.'],
 ['rock-lively','Is a rock alive?','Compare observed properties of rocks and organisms.']
 ]
 for(const [id,q,representation] of cases){
  const fixture={...pack,resources:[{...resource,detail:{...resource.detail,knowledge:'Synthetic explanation for routing only.',discovery:{...discovery,question:q,representation,prerequisite:'Synthetic prerequisite',modelLimit:'Synthetic limitation'}}}}],offerings:[{...pack.offerings[0],conceptId:'test:'+id,terms:[q]}]}
  const ctx={...input,question:q,context:{...input.context,text:q},verified:fixture}
  assert.equal(adaptiveDecision({...ctx,explorationChoice:'explore'}).kind,'discover',id)
  assert.equal(adaptiveDecision({...ctx,explorationChoice:'explore',verified:null}).kind,'gap',id)
  assert.equal(adaptiveDecision({...ctx,explorationChoice:'explain'}).kind,'explain',id)
  assert.equal(adaptiveDecision({...ctx,willing:false,explorationChoice:'explore'}).kind,'pause',id)
 }
})
