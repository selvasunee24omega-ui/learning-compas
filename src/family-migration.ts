import type {Context} from './family-repository.js'
type Legacy={id:string;links:readonly string[];syntheticSample?:boolean}
export function planLegacyMigration(records:readonly Legacy[],selected:readonly string[],destination:Context,current:Context,authorized:boolean,confirmed:boolean){
 if(authorized!==true||confirmed!==true||destination.familyId!==current.familyId||destination.childId!==current.childId||destination.generation!==current.generation||!destination.familyId.trim()||!destination.childId.trim())throw Error('Access denied')
 const map=new Map(records.map(r=>[r.id,r]));const ids=new Set(selected)
 if(map.size!==records.length||ids.size!==selected.length||!ids.size)throw Error('Invalid selection')
 for(const id of ids){const r=map.get(id);if(!r||!id.trim()||r.syntheticSample===true||!Array.isArray(r.links)||r.links.some(l=>!ids.has(l)))throw Error('Invalid selection')}
 return {scope:{familyId:destination.familyId,childId:destination.childId},legacyIds:[...ids],status:'planned' as const,preserveSource:true}
}
