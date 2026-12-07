export type VisualAsset = {
 id:string; version:string; resourceId:string; conceptId:string;
 kind:'diagram'|'comparison'|'process'|'cross-section'|'microscopic'|'map'|'timeline'|'math'|'photograph';
 path:string; sha256:string; creator:string; source:string; rights:'original'|'licensed'|'unknown';
 attribution:string; alt:string; description:string; limitation:string;
 status:'draft'|'approved'; accessibilityReviewed:boolean; withdrawn:boolean
}
// Metadata selection only. Caller must authenticate manifest and verify media bytes before rendering.
export function selectVisualAsset(assets:readonly VisualAsset[],resourceId:string,conceptId:string):VisualAsset|null {
 const matches=assets.filter(a=>a.resourceId===resourceId&&a.conceptId===conceptId&&a.status==='approved'&&a.accessibilityReviewed===true&&a.withdrawn===false&&['original','licensed'].includes(a.rights)&&/^[a-f0-9]{64}$/.test(a.sha256)&&/^\/visuals\/[a-zA-Z0-9_-]+\.(png|webp|jpg)$/.test(a.path)&&[a.id,a.version,a.creator,a.source,a.attribution,a.alt,a.description,a.limitation].every(v=>typeof v==='string'&&v.trim()))
 return matches.length===1?matches[0]:null
}
