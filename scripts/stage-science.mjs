// Offline editorial staging only. Never import from application entrypoints.
export function stageScience(direct, candidates, crosswalk) {
  const fail = message => { throw new Error(message); };
  for (const pack of [direct, candidates, crosswalk]) {
    if (pack?.schemaVersion !== 1 || pack.status !== "draft") fail("Expected draft schema v1");
  }
  const seen = new Set(), references = new Map();
  for (const row of crosswalk.references) {
    if (!/^SCI-(LS|EC)-\d{3}$/.test(row.sourceId) || row.status !== "unresolved" ||
        !Array.isArray(row.evidence) || !row.evidence.length || references.has(row.sourceId)) fail("Invalid crosswalk");
    references.set(row.sourceId, row.evidence);
  }
  const output = [];
  function add(row, candidate) {
    if (!/^SCI-(MT|FM|EN|WE|ES|SI|HB|LS|EC)-\d{3}$/.test(row.sourceId) ||
        row.status !== "draft" || seen.has(row.sourceId)) fail("Invalid or duplicate draft identifier");
    const label = candidate ? row.proposedLabel : row.label;
    if (typeof label !== "string" || !label.trim()) fail("Missing label");
    if (candidate) {
      if (row.identityStatus !== "unresolved" || row.independentReview !== false ||
          !references.has(row.sourceId) || typeof row.proposedDefinition !== "string" ||
          !row.proposedDefinition.trim()) fail("Invalid unresolved candidate");
    } else if (!["D02","D08"].includes(row.domain) || typeof row.sourceRow !== "string" ||
               !row.sourceRow.trim() || references.has(row.sourceId)) fail("Invalid direct provenance");
    seen.add(row.sourceId);
    output.push({sourceId:row.sourceId,label,status:"draft",runtimeEligible:false,
      identityStatus:candidate?"unresolved":"source-recovered",
      provenance:candidate?references.get(row.sourceId):row.sourceRow,
      ...(candidate?{proposedDefinition:row.proposedDefinition}:{domain:row.domain})});
  }
  for (const row of direct.records) add(row,false);
  for (const row of candidates.records) add(row,true);
  for (const id of references.keys()) if (!seen.has(id)) fail("Unmatched crosswalk");
  return output.sort((a,b)=>a.sourceId.localeCompare(b.sourceId));
}
