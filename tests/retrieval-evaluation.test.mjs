import test from 'node:test'
import assert from 'node:assert/strict'
import {evaluate} from '../.inquiry-test/retrieval/evaluation.js'
import {rankCandidates,normalizeAlias} from '../.inquiry-test/retrieval/releaseIndex.js'
const entries=[['egg','dragonfly egg'],['flight','dragonfly flight'],['fusion','solar fusion'],['cell','plant cell'],['equator','earth equator'],['fraction','equal fractions'],['water','water evaporation'],['music','musical rhythm']].map(([resourceId,alias])=>({resourceId,conceptId:resourceId,aliases:[alias],band:'6-9',source:'Synthetic fixture'}))
const index={version:'synthetic-v1',locale:'en',asOf:'2026-12-04',entries}
const cases=[
 ['exact','dragonfly egg',['egg']],['expanded','how does a dragonfly egg survive',['egg']],['paraphrase','how does the sun make energy',['fusion']],['exact2','plant cell',['cell']],['expanded2','where is the earth equator',['equator']],['math','equal fractions',['fraction']],['water','why does water disappear',['water']],['music','musical rhythm',['music']],['unknown','quantum gravity',[]],['ambiguous','dragonfly',[]],['unknown2','dragonfly passport',[]]
].map(([id,question,relevant])=>({id,question,relevant,band:'6-9'}))
test('metric arithmetic and abstention',()=>{const r=evaluate([{id:'a',question:'x',band:'6-9',relevant:['a','b']},{id:'b',question:'y',band:'6-9',relevant:[]}],c=>c.id==='a'?['z','a']:[],2);assert.equal(r.precisionAtK,.5);assert.equal(r.recallAtK,.5);assert.equal(r.mrr,.5);assert.equal(r.negativeAbstentionRate,1)})
test('compare exact and lexical baseline without claiming candidate relevance is answer safety',()=>{const exact=evaluate(cases,c=>entries.filter(e=>e.aliases.includes(normalizeAlias(c.question))).map(e=>e.resourceId),3);const lexical=evaluate(cases,c=>rankCandidates(index,c.question,c.band,3).map(x=>x.entry.resourceId),3);assert.ok(lexical.recallAtK>=exact.recallAtK);assert.ok(lexical.negativeAbstentionRate<=exact.negativeAbstentionRate);console.log(JSON.stringify({exact,lexical}))})

import {rankBM25} from '../.inquiry-test/retrieval/bm25.js'
test('BM25 shared benchmark',()=>{const result=evaluate(cases,c=>rankBM25(index,c.question,c.band,3).map(x=>x.entry.resourceId),3);assert.equal(result.cases,11);console.log(JSON.stringify({bm25:result}))})
test('BM25 exact topic, no overlap and band filtering',()=>{assert.equal(rankBM25(index,'dragonfly egg','6-9')[0].entry.resourceId,'egg');assert.deepEqual(rankBM25(index,'unrelated','6-9'),[]);assert.deepEqual(rankBM25(index,'dragonfly','12-15'),[]);assert.deepEqual(rankBM25(index,'dragonfly','6-9',0),[])})
