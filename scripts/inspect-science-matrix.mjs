// Editorial inspection only. Never returns runtime edges.
export function inspectScienceMatrix(pack, knownIds) {
 if(pack?.status !== 'draft' || !Array.isArray(pack.rows)) throw Error('Expected draft matrix')
 const pairs=new Set(), typed=new Set(), rowIds=new Set(), issues=[]
 for(const r of pack.rows){
  if(!Number.isInteger(r.row)||rowIds.has(r.row)) throw Error('Invalid or duplicate row')
  rowIds.add(r.row)
  if(r.status!=='draft'||!['foundation','depth','related','application'].includes(r.relation)) throw Error('Invalid draft relation')
  if(typeof r.from!=='string'||typeof r.to!=='string'||!r.source?.startsWith('https://')) throw Error('Invalid provenance or endpoint')
  const pair=JSON.stringify([r.from,r.to].sort()); pairs.add(pair)
  const key=JSON.stringify([r.from,r.to,r.relation])
  if(typed.has(key)) issues.push({row:r.row,kind:'duplicate-typed'})
  typed.add(key)
  if(!knownIds.has(r.from)||!knownIds.has(r.to)) issues.push({row:r.row,kind:'unresolved-endpoint'})
  if(r.blocked) issues.push({row:r.row,kind:'quarantined'})
 }
 return {rows:pack.rows.length,pairs:pairs.size,issues,runtimeEdges:[]}
}
