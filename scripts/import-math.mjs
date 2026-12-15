import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {importRows} from '../.inquiry-test/content.js'
const source=readFileSync(new URL('../content/source/math-2026-11-26.json',import.meta.url))
if(createHash('sha256').update(source).digest('hex')!=='20f6dfee760e48e4102c8e7121936f92331e8d2e9b8b1f3753ca2537780cde9b')throw Error('Source digest mismatch')
const snapshot=importRows(JSON.parse(source),'math-staging-2026-11-26')
const output=JSON.stringify(snapshot,null,2)+'\n'
const path=new URL('../content/staging/math-v1.json',import.meta.url)
if(process.argv.includes('--write'))writeFileSync(path,output)
console.log(JSON.stringify({sourceSha256:createHash('sha256').update(source).digest('hex'),concepts:snapshot.concepts.length,offerings:snapshot.offerings.length,edges:snapshot.edges.length}))
if(!process.argv.includes('--write')){
 const current=JSON.parse(readFileSync(path,'utf8'))
 for(const key of ['concepts','offerings','edges']){
 const normalize=rows=>rows.map(r=>JSON.stringify(Object.fromEntries(Object.entries(r).sort(([a],[b])=>a.localeCompare(b))))).sort()
 if(JSON.stringify(normalize(current[key]))!==JSON.stringify(normalize(snapshot[key])))throw Error('Staging drift: '+key)
 }
}
