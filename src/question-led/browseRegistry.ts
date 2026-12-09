import type {Pack} from '../pedagogy.js'
export type BrowseNode={id:string;label:string;conceptIds?:readonly string[];children?:readonly BrowseNode[];mappingStatus?:'pending'|'verified'}
export function validateBrowseNodes(nodes:readonly BrowseNode[],pack:Pack|null|undefined):string[]{
 const errors:string[]=[];const seen=new Set<string>();const approved=new Set(pack?.offerings.filter(o=>o.status==='approved'&&o.band==='6-9'&&o.source.trim()).map(o=>o.conceptId)??[]);
 function visit(n:BrowseNode,parent?:string){
 if(!n.id.trim()||seen.has(n.id))errors.push('Invalid or duplicate node: '+n.id);seen.add(n.id);
 if(!n.label.trim())errors.push('Empty label: '+n.id);
 if(parent&&!n.id.startsWith(parent+':'))errors.push('Invalid parent: '+n.id);
 const links=n.conceptIds??[];
 if(new Set(links).size!==links.length)errors.push('Duplicate concept link: '+n.id);
 if(links.length&&n.mappingStatus!=='verified')errors.push('Unverified mapping: '+n.id);
 for(const id of links)if(!approved.has(id))errors.push('Unavailable concept: '+id);
 for(const child of n.children??[])visit(child,n.id);
 }
 for(const node of nodes)visit(node);return errors;
}
