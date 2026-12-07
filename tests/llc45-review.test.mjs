import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,cpSync,mkdirSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
const root=fileURLToPath(new URL('../',import.meta.url))
const script='scripts/validate-llc45-review.mjs'
const file=n=>'content/staging/llc45-pilot-'+n+'.json'
function run(mutate){
 const dir=mkdtempSync(join(tmpdir(),'llc45-'))
 try{
 for(const p of ['scripts','src','content/staging'])mkdirSync(join(dir,p),{recursive:true})
 for(const p of [script,'src/thinking-practices.ts',...['review-manifest','evidence-index','wording-review','concept-reconciliation','matrix-edge-review','pedagogy-review'].map(file)])cpSync(join(root,p),join(dir,p))
 const edit=(n,fn)=>{const p=join(dir,file(n));const j=JSON.parse(readFileSync(p));fn(j);const b=Buffer.from(JSON.stringify(j,null,2)+'\n');writeFileSync(p,b);return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')}
 mutate?.(edit)
 return spawnSync(process.execPath,[join(dir,script)],{encoding:'utf8'})
 }finally{rmSync(dir,{recursive:true,force:true})}
}
test('pilot review baseline passes',()=>{const r=run();assert.equal(r.status,0,r.stderr)})
test('premature approval rejected',()=>{const r=run(edit=>{const sha=edit('review-manifest',j=>j.encounters[0].status='approved');const e=edit('evidence-index',j=>j.manifestBlob=sha);edit('wording-review',j=>{j.manifestBlob=sha;j.evidenceIndexBlob=e});const c=edit('concept-reconciliation',j=>j.manifestBlob=sha);edit('matrix-edge-review',j=>j.reconciliationBlob=c);edit('pedagogy-review',j=>j.manifestBlob=sha)});assert.equal(r.status,1,r.stderr)})
test('unknown practice rejected',()=>assert.equal(run(edit=>edit('pedagogy-review',j=>j.records[0].practice='LTP-99')).status,1))
test('private reflection prompt rejected',()=>assert.equal(run(edit=>edit('pedagogy-review',j=>j.records.find(x=>x.encounterKey==='llc45:private-reflection').question='Record your thoughts')).status,1))
test('stale dependency rejected',()=>assert.equal(run(edit=>edit('wording-review',j=>j.manifestBlob='stale')).status,1))
test('mandatory graph edge rejected',()=>assert.equal(run(edit=>edit('matrix-edge-review',j=>j.edges[0].required=true)).status,1))
