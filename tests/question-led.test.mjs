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
  const fixture={...pack,resources:[{...resource,detail:{...resource.detail,knowledge:'Synthetic explanation for routing only.',discovery:{...discovery,question:q,representation,prerequisite:'Synthetic prerequisite',modelLimit:'Synthetic limitation'}}}],offerings:[{...pack.offerings[0],conceptId:'test:'+id,terms:[q]}]}
  const ctx={...input,question:q,context:{...input.context,text:q},verified:fixture}
  assert.equal(adaptiveDecision({...ctx,explorationChoice:'explore'}).kind,'discover',id)
  assert.equal(adaptiveDecision({...ctx,explorationChoice:'explore',verified:null}).kind,'gap',id)
  assert.equal(adaptiveDecision({...ctx,explorationChoice:'explain'}).kind,'explain',id)
  assert.equal(adaptiveDecision({...ctx,willing:false,explorationChoice:'explore'}).kind,'pause',id)
 }
})

test('direct explanation and uncertainty respect agency',()=>{
 assert.equal(adaptiveDecision(input).kind,'explain')
 assert.equal(adaptiveDecision({...input,explorationChoice:'unsure'}).kind,'pause')
})
test('historical context requires explicit selection and confirmation and is not current evidence',()=>{
 const moments=[{id:'m1',questionId:'q1',words:'Earlier hypothesis',voice:'child',kind:'hypothesis'},{id:'m2',questionId:'q1',words:'Other words',voice:'parent',kind:'explanation'}]
 const continuity={moments,selectedIds:['m1'],parentConfirmed:true}
 const result=adaptiveDecision({...input,continuity})
 assert.equal(result.continuity.length,1)
 assert.equal(result.continuity[0].status,'historical-context')
 assert.equal(result.evidence.kind,'not-observed')
 assert.deepEqual(adaptiveDecision({...input,continuity:{...continuity,parentConfirmed:false}}).continuity,[])
 assert.equal(adaptiveDecision({...input,continuity,willing:false}).continuity,undefined)
})
test('bridge requires released unique target, matching band and confirmed familiarity',()=>{
 const conceptualBridge={id:'bridge1',target:'test:sun',familiarSource:'test:atoms',sharedRelationship:'Synthetic connection',limitation:'Synthetic limitation',source:discovery.source}
 const verified={...pack,resources:[{...resource,detail:{...resource.detail,conceptualBridge}}]}
 const familiarity={conceptIds:['test:atoms'],parentConfirmed:true}
 const ctx={...input,verified,familiarity}
 assert.equal(adaptiveDecision(ctx).bridge?.id,'bridge1')
 assert.equal(adaptiveDecision({...ctx,familiarity:{...familiarity,parentConfirmed:false}}).bridge,undefined)
 assert.equal(adaptiveDecision({...ctx,familiarity:{...familiarity,conceptIds:[]}}).bridge,undefined)
 assert.equal(adaptiveDecision({...ctx,context:{...ctx.context,ageBand:'9-12'}}).bridge,undefined)
 assert.equal(adaptiveDecision({...ctx,verified:{...verified,resources:[verified.resources[0],verified.resources[0]]}}).bridge,undefined)
 assert.equal(adaptiveDecision({...ctx,context:{...ctx.context,hazard:'present'}}).bridge,undefined)
})

 test('LLC-61 parent preview does not bypass released content or safety',()=>{
 for(const q of ['What is fertilization?','How are babies made?','What is puberty?','What is intercourse?']){
 const ctx={...input,question:q,context:{...input.context,text:q},verified:null};
 assert.equal(adaptiveDecision(ctx).kind,'reproductive-preview');
 assert.equal(adaptiveDecision(ctx).knowledge,undefined);
 assert.equal(adaptiveDecision({...ctx,parentReproductiveChoice:'preview'}).knowledge.kind,'gap');
 assert.equal(adaptiveDecision({...ctx,parentReproductiveChoice:'revisit'}).kind,'pause');
 }
 const q='Someone touched me without consent';
 assert.equal(adaptiveDecision({...input,question:q,context:{...input.context,text:q},willing:false}).kind,'safety');
 });

test('LLC-61 contextual wording and ordinary inquiry controls',()=>{
 for(const q of ['Where do babies come from?']) assert.equal(adaptiveDecision({...input,question:q,context:{...input.context,text:q}}).kind,'reproductive-preview');
 for(const q of ['My class mate likes leaves','What happens inside an egg?','Why do birds migrate?','Why are dragonflies mating?','Why do dragonflies join together?','How do animals make babies?','How do plants reproduce?','How are flowers fertilized?']) assert.notEqual(adaptiveDecision({...input,question:q,context:{...input.context,text:q}}).kind,'reproductive-preview');
});

test('LLC-61 depth selection uses only matching approved offerings',()=>{
 const q='What is fertilization?'; const r={...resource,detail:{knowledge:'Synthetic concise'}}; const deep={...r,id:'deep',detail:{knowledge:'Synthetic deeper'}};
 const o={...pack.offerings[0],terms:[q],depth:'meaning'};
 const verified={...pack,resources:[r,deep],offerings:[o,{...o,depth:'relationships',resourceIds:['deep']}]};
 const ctx={...input,question:q,context:{...input.context,text:q},verified};
 assert.equal(adaptiveDecision(ctx).knowledge,undefined);
 assert.equal(adaptiveDecision({...ctx,parentReproductiveChoice:'preview'}).knowledge.text,'Synthetic concise');
 assert.equal(adaptiveDecision({...ctx,parentReproductiveChoice:'deeper'}).knowledge.text,'Synthetic deeper');
 assert.equal(adaptiveDecision({...ctx,parentReproductiveChoice:'deeper',verified:{...verified,resources:[r,{...deep,status:'draft'}]}}).knowledge.kind,'gap');
 assert.equal(adaptiveDecision({...ctx,parentReproductiveChoice:'preview',context:{...ctx.context,ageBand:'9-12'}}).knowledge.kind,'gap');
});
