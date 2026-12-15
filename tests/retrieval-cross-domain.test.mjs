import test from 'node:test'
import assert from 'node:assert/strict'
import {domains,entries,cases,index} from './fixtures/retrieval-cross-domain.mjs'
import {evaluate} from '../.inquiry-test/retrieval/evaluation.js'
import {normalizeAlias,rankCandidates} from '../.inquiry-test/retrieval/releaseIndex.js'
import {rankBM25} from '../.inquiry-test/retrieval/bm25.js'
import {fuseRanks} from '../.inquiry-test/retrieval/fusion.js'
test('fixture coverage and label integrity',()=>{
 assert.equal(domains.length,12);assert.equal(entries.length,24);assert.equal(cases.length,108)
 assert.equal(new Set(cases.map(c=>c.id)).size,cases.length)
 for(const c of cases)for(const id of c.relevant)assert.ok(entries.some(e=>e.resourceId===id&&e.band===c.band))
 for(const [id] of domains)assert.equal(cases.filter(c=>c.domain===id).length,9)
})
test('cross-domain baseline and ablation',()=>{
 const methods={exact:c=>entries.filter(e=>e.band===c.band&&e.aliases.includes(normalizeAlias(c.question))),jaccard:c=>rankCandidates(index,c.question,c.band,3).map(x=>x.entry),bm25:c=>rankBM25(index,c.question,c.band,3).map(x=>x.entry)}
 const configs=[['exact'],['jaccard'],['bm25'],['exact','jaccard','bm25'],['jaccard','bm25'],['exact','bm25'],['exact','jaccard']]
 const reports=configs.map(names=>{
 const retrieve=c=>fuseRanks(index,names.map(channel=>({channel,releaseVersion:index.version,locale:index.locale,entries:methods[channel](c)})),c.band,3).map(x=>x.entry.resourceId)
 for(const c of cases.filter(c=>c.kind==='wrong-band'))assert.deepEqual(retrieve(c),[])
 const summarize=({rows,...metrics})=>({...metrics,failures:rows.filter(r=>r.expected.length?r.hits<r.expected.length:r.ids.length>0).map(r=>r.id)})
 return {channels:names,overall:summarize(evaluate(cases,retrieve,3)),domains:domains.map(([id])=>({id,...summarize(evaluate(cases.filter(c=>c.domain===id),retrieve,3))}))}
 })
 console.log('CROSS_DOMAIN_ABLATION '+JSON.stringify(reports))
})
