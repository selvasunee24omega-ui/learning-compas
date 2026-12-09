import type {Pack} from '../pedagogy.js'
import {sharedResources,resourceKinds} from '../pedagogy.js'
import type {BrowseNode} from './browseRegistry.js'
/** Parent-directed browsing. Caller must supply a verified release pack, not staging content. */
export function browseConcept(node:BrowseNode,conceptId:string,verified:Pack|null|undefined){
 if(!verified||node.mappingStatus!=='verified'||!node.conceptIds?.includes(conceptId))return null
 const offerings=verified.offerings.filter(o=>o.conceptId===conceptId&&o.band==='6-9'&&o.status==='approved'&&Boolean(o.source.trim()))
 if(!offerings.length)return null
 const matches=offerings.map(offering=>({offering,resource:undefined}))
 return {conceptId,offerings,groups:resourceKinds.map(kind=>({kind,resources:sharedResources(matches,verified,kind,'en')})).filter(g=>g.resources.length>0)}
}
