import {useState} from 'react'
import {parentNavigation} from './parent-navigation'
import {browseConcept} from './question-led/parentBrowse'
import verifiedToolkit from 'virtual:compass-toolkit'
import type {BrowseNode} from './question-led/browseRegistry'
const descriptions:Record<string,string>={everyday:'Discover ideas in familiar moments.',domains:'Browse the different areas of knowledge.',interests:'Follow a fascination.',experiences:'Find ways to explore through doing.'}
export function ParentExplore(){
 const [door,setDoor]=useState<string|null>(null)
 const selected=parentNavigation.find(n=>n.id===door)
 function concepts(n:BrowseNode){
  return (n.conceptIds??[]).map(id=>browseConcept(n,id,verifiedToolkit)).filter(x=>x!==null)
 }
 return <section aria-labelledby="parent-explore-title">
 <h1 id="parent-explore-title">Explore the World</h1>
 <p>Choose what you would like to introduce or explore together. Nothing needs to be completed.</p>
 {!selected?<div className="home-grid">{parentNavigation.map(n=><button type="button" key={n.id} className="collection" onClick={()=>setDoor(n.id)}><strong>{n.label}</strong><p>{descriptions[n.id]}</p></button>)}</div>:<>
 <button type="button" onClick={()=>setDoor(null)}>All exploration pathways</button>
 <h2>{selected.label}</h2>
 {selected.children?.map(n=><details className="collection" key={n.id}><summary>{n.label}</summary>{n.children?.map(c=><details key={c.id}><summary>{c.label}</summary>{concepts(c).length?concepts(c).map(result=><div key={result.conceptId}>{result.offerings.map(o=><p key={o.id}>{o.target}</p>)}{result.groups.map(g=><details key={g.kind}><summary>{g.kind}</summary>{g.resources.map(r=><div key={r.id}><h4>{r.title}</h4><p>{r.instruction}</p>{r.href&&<a href={r.href} target="_blank" rel="noopener noreferrer">Open resource</a>}</div>)}</details>)}</div>):<p>Reviewed material is not available here yet.</p>}</details>)}</details>)}
 </>}
 </section>
}
