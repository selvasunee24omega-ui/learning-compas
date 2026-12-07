import {useState} from 'react'
import assets from 'virtual:compass-visuals'
import {selectVisualAsset} from './question-led/visualAsset'
export function VerifiedVisual({resourceId,conceptId,fallback}:{resourceId:string;conceptId:string;fallback:string}){
 const selected=selectVisualAsset(assets,resourceId,conceptId)
 const asset=selected?assets.find(a=>a.id===selected.id):undefined
 const [failed,setFailed]=useState<string|null>(null)
 if(!asset) return <p>{fallback}</p>
 return <figure style={{margin:'1rem 0'}}>
  {failed!==asset.id&&<img src={asset.dataUrl} alt={asset.alt} onError={()=>setFailed(asset.id)} style={{maxWidth:'100%',height:'auto'}} loading="lazy"/>}
  <figcaption><p>{asset.description}</p><p>Model limitation: {asset.limitation}</p><p>Credit: {asset.attribution}</p></figcaption>
 </figure>
}
