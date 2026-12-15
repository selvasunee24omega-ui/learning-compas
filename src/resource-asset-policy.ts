// Validation for a future signed asset manifest; not an authorization or renderer.
export type AssetPermission={resourceId:string;work:string;edition:string;asset:string;creator:string;source:string;locator:string;attribution:string;rightsEvidence:string;mode:'external-link'|'reproduce';commercial:boolean;approved:boolean;expiresOn?:string}
const nonempty=(v:unknown):v is string=>typeof v==='string'&&!!v.trim()
const https=(v:string)=>{try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}}
const day=(v:unknown):v is string=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v
export function eligibleAsset(p:AssetPermission|undefined,context:{authenticated:boolean;resourceId:string;asOf:string;commercial:boolean}):boolean{
 return !!p&&context.authenticated===true&&p.approved===true&&p.resourceId===context.resourceId&&
 [p.resourceId,p.work,p.edition,p.asset,p.creator,p.attribution,p.rightsEvidence].every(nonempty)&&
 nonempty(p.source)&&https(p.source)&&nonempty(p.locator)&&https(p.locator)&&
 (p.mode==='external-link'||p.mode==='reproduce')&&typeof p.commercial==='boolean'&&
 (!context.commercial||p.commercial===true)&&day(context.asOf)&&
 (p.expiresOn===undefined||(day(p.expiresOn)&&p.expiresOn>=context.asOf))
}
