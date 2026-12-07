import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const load=n=>{const b=readFileSync(new URL('../content/staging/llc45-pilot-'+n+'.json',import.meta.url));return {data:JSON.parse(b),sha:createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')}}
const [M,E,W,C,G,D]=["review-manifest","evidence-index","wording-review","concept-reconciliation","matrix-edge-review","pedagogy-review"].map(load)
const m=M.data,e=E.data,w=W.data,c=C.data,g=G.data,d=D.data
const keys=new Set(m.encounters.map(x=>x.encounterKey))
assert.equal(keys.size,24);assert.equal(m.encounters.length,24)
for(const x of [e,c,d]){assert.equal(x.records.length,24);assert.equal(new Set(x.records.map(y=>y.encounterKey)).size,24);assert.ok(x.records.every(y=>keys.has(y.encounterKey)))}
for(const x of [e,w,c,d])assert.equal(x.manifestBlob,M.sha)
assert.equal(w.evidenceIndexBlob,E.sha);assert.equal(g.reconciliationBlob,C.sha)
assert.ok(m.encounters.every(x=>x.status==='draft'&&x.release==='blocked'))
for(const x of [e,d])assert.ok(x.records.every(y=>y.status==='draft'&&y.release==='blocked'))
assert.ok(w.records.every(x=>keys.has(x.encounterKey)))
assert.equal(new Set(e.records.flatMap(x=>x.registeredClaimIds)).size,55)
assert.equal(new Set(e.records.flatMap(x=>x.policyIds)).size,4)
const practices=readFileSync(new URL('../src/thinking-practices.ts',import.meta.url),'utf8')
assert.ok(d.records.every(x=>practices.includes("'"+x.practice+"':")))
assert.ok(g.edges.every(x=>keys.has(x.fromEncounter)&&keys.has(x.toEncounter)&&x.required===false&&x.status==='draft'&&![x.fromEncounter,x.toEncounter].includes('llc45:private-reflection')))
const p=d.records.find(x=>x.encounterKey==='llc45:private-reflection');assert.equal(p.question,null);assert.equal(p.expression,null);assert.equal(p.vocabulary.length,0)
console.log('LLC45 review bundle structural checks passed; no release approval implied')
