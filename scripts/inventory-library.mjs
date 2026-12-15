import {readdir,readFile} from 'node:fs/promises'
import {join} from 'node:path'
async function walk(dir){const out=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory())out.push(...await walk(p));else if(e.isFile()&&p.endsWith('.json'))out.push(p)}return out}
const files=await walk(process.argv[2]??'content')
const rows=[],errors=[]
let snapshots=0
for(const file of files.sort()){
 let doc;try{doc=JSON.parse(await readFile(file,'utf8'))}catch(e){errors.push({file,error:String(e)});continue}
 if(!Array.isArray(doc?.pack?.resources)||!Array.isArray(doc?.editorial?.records))continue
 snapshots++
 for(const r of doc.pack.resources){
 const d=doc.editorial.records.find(x=>x.resourceId===r.id)
 if(!d){errors.push({file,id:r.id,error:'Missing editorial record'});continue}
 if(!d.livingBook&&!d.library&&!['read','look','listen','online'].includes(r.kind))continue
 const category=d.joy?'joy':d.library?'structured-library':d.livingBook?'legacy-book':d.knowledge||d.claims||d.discovery?'knowledge-or-representation':'candidate-needs-classification'
 rows.push({file,id:r.id,title:r.title,category,rights:r.rights,approval:d.approval,concepts:doc.pack.offerings.filter(o=>o.resourceIds?.includes(r.id)||o.resourceId===r.id).map(o=>o.conceptId),migration:d.library?'review-existing-metadata':category==='legacy-book'?'enrich-and-review':'classify-before-migration'})
 }
}
console.log(JSON.stringify({filesScanned:files.length,snapshots,rows,errors},null,2))
if(errors.length)process.exitCode=1
