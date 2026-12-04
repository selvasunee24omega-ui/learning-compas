import {selectVisualAsset} from './visualAsset.js'
import type {VisualAsset} from './visualAsset.js'
// Only pass a manifest authenticated by the release pipeline.
export async function verifiedVisual(assets:readonly VisualAsset[],resourceId:string,conceptId:string,read:(path:string)=>Promise<ArrayBuffer>,digest:(bytes:ArrayBuffer)=>Promise<string>){
 const asset=selectVisualAsset(assets,resourceId,conceptId)
 if(!asset) return null
 try {
  const bytes=await read(asset.path)
  if(bytes.byteLength===0||bytes.byteLength>8*1024*1024||await digest(bytes)!==asset.sha256) return null
  const b=new Uint8Array(bytes)
  const png=b.length>=8&&[137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v)
  const jpg=b.length>=3&&b[0]===255&&b[1]===216&&b[2]===255
  const webp=b.length>=12&&String.fromCharCode(...b.slice(0,4))==='RIFF'&&String.fromCharCode(...b.slice(8,12))==='WEBP'
  const mime=asset.path.endsWith('.png')&&png?'image/png':asset.path.endsWith('.jpg')&&jpg?'image/jpeg':asset.path.endsWith('.webp')&&webp?'image/webp':null
  return mime?{asset,bytes,mime}:null
 }catch{return null}
}
