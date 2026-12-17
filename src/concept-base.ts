// Concept base: one record per canonical concept, assembled from the Notion knowledge imports by
// scripts/build-concept-base.mjs (teaching record, inquiry questions, vocabulary, relationships, aliases).
// Draft knowledge: loaded only in the founder preview build; family builds carry none of it.
export type ConceptBase = {
  conceptId: string; label: string; domain?: string; status: 'draft'
  understanding?: string; answer?: string; encounter?: string; guidance?: string; evidence?: string
  misconception?: string; transfer?: string; safety?: string; readiness?: string; representation?: string; offering69?: string
  aliases: string[]; questions: { text: string; from: string }[]; vocabulary: { terms: string[]; example?: string }
  supports: { id: string; label: string }[]; supportedBy: { id: string; label: string }[]; sources: string[]
  related?: { id: string; label: string; why?: string }[]
}
const records: ConceptBase[] = import.meta.env.VITE_FOUNDER_PREVIEW === '1'
  ? Object.values(import.meta.glob<{ records: ConceptBase[] }>('../content/generated/concept-base.json', { eager: true, import: 'default' }))[0]?.records ?? []
  : []
const byId = new Map(records.map(r => [r.conceptId, r]))
export const conceptBase = (id?: string) => (id ? byId.get(id) : undefined)

// Draft links from the Explore tree (doorways, domains, subheadings) to Atlas concepts, built by
// scripts/build-explore-atlas.mjs. Candidate links: founder preview only.
const explore: Record<string, { conceptIds: string[]; basis: string }> = import.meta.env.VITE_FOUNDER_PREVIEW === '1'
  ? Object.values(import.meta.glob<{ links: Record<string, { conceptIds: string[]; basis: string }> }>('../content/generated/explore-atlas.json', { eager: true, import: 'default' }))[0]?.links ?? {}
  : {}
export const exploreConcepts = (nodeId: string) => {
  const link = explore[nodeId]
  return link ? { basis: link.basis, concepts: link.conceptIds.flatMap(id => byId.get(id) ?? []) } : undefined
}

// Concepts that share a Knowledge Domains heading with this one, other domains first: "explored alongside" (derived,
// draft). Only the Knowledge Domains doorway counts: its headings are grouped by registry strand, while the other
// doorways also hold word matches ('Place' beside 'place-value cards') that would make poor neighbours.
const headingsOf = new Map<string, string[]>()
for (const [node, link] of Object.entries(explore)) if (node.startsWith('domains:') && !/by Claude/.test(link.basis))
  for (const id of link.conceptIds) headingsOf.set(id, [...(headingsOf.get(id) ?? []), node])
export function alongside(conceptId: string, limit = 5): { id: string; label: string }[] {
  const own = conceptId.split(':')[0], seen = new Map<string, number>()
  for (const node of headingsOf.get(conceptId) ?? []) for (const id of explore[node].conceptIds) if (id !== conceptId) seen.set(id, (seen.get(id) ?? 0) + 1)
  return [...seen].sort((a, b) => Number(b[0].split(':')[0] !== own) - Number(a[0].split(':')[0] !== own) || b[1] - a[1])
    .slice(0, limit).flatMap(([id]) => byId.has(id) ? [{ id, label: byId.get(id)!.label }] : [])
}
