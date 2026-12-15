import test from 'node:test'
import assert from 'node:assert/strict'
import {entries,index} from './fixtures/retrieval-cross-domain.mjs'
import {evaluate} from '../.inquiry-test/retrieval/evaluation.js'
import {rankCandidates} from '../.inquiry-test/retrieval/releaseIndex.js'
import {rankBM25} from '../.inquiry-test/retrieval/bm25.js'
import {fuseRanks} from '../.inquiry-test/retrieval/fusion.js'
// Provisional synthetic labels: both concepts explicitly requested, not mandatory teaching routes.
const cases=[
 ['garden','How does garden compost help a food chain?',['10-gardening','01-food chain']],
 ['art','Can colour mixing and line symmetry help me design a kolam?',['06-colour','03-symmetry']],
 ['song','How do rhyming words fit musical rhythm?',['04-rhyme','06-rhythm']],
 ['market','How can equal fractions help with a household budget?',['03-fractions','10-budget']],
 ['machine','Can magnetic force move a lever mechanism?',['02-magnetism','07-lever']],
 ['memory','Can active listening help me collect oral history?',['09-listening','05-oral-history']],
 ['community','How can community services make a fair decision?',['11-civic','11-fairness']],
 ['rest','Can a sleep routine help attention awareness?',['08-sleep','12-attention']],
 ['permission','How do asking permission and a fair decision fit together?',['09-consent','11-fairness']],
 ['computer','Can algorithm steps describe line symmetry?',['07-algorithm','03-symmetry']],
 ['reflection','How can thinking reflection help active listening?',['12-reflection','09-listening']],
 ['food','How are food digestion and a food chain connected?',['08-digestion','01-food chain']]
].map(([id,question,relevant])=>({id,question,relevant,band:'6-9'}))
test('multi-target labels are valid and distinct',()=>{
 for(const c of cases){assert.equal(new Set(c.relevant).size,2);for(const id of c.relevant)assert.ok(entries.some(e=>e.resourceId===id))}
})
test('interdisciplinary candidate retrieval reports both-target coverage',()=>{
 const methods={jaccard:c=>rankCandidates(index,c.question,c.band,3).map(x=>x.entry),bm25:c=>rankBM25(index,c.question,c.band,3).map(x=>x.entry)}
 const reports=[['jaccard'],['bm25'],['jaccard','bm25']].map(names=>{
 const r=evaluate(cases,c=>fuseRanks(index,names.map(channel=>({channel,releaseVersion:index.version,locale:index.locale,entries:methods[channel](c)})),c.band,3).map(x=>x.entry.resourceId),3)
 return {channels:names,...r,bothTargets:r.rows.filter(x=>x.hits===2).length}
 })
 console.log('INTERDISCIPLINARY '+JSON.stringify(reports))
})
