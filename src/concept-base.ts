// Concept base: one record per canonical concept, assembled from the Notion knowledge imports by
// scripts/build-concept-base.mjs (teaching record, inquiry questions, vocabulary, relationships, aliases).
// Draft knowledge: loaded only in the founder preview build; family builds carry none of it.
export type ConceptBase = {
  conceptId: string; label: string; domain?: string; status: 'draft'
  understanding?: string; answer?: string; encounter?: string; guidance?: string; evidence?: string
  misconception?: string; transfer?: string; safety?: string; readiness?: string; representation?: string; offering69?: string
  aliases: string[]; questions: { text: string; from: string }[]; vocabulary: { terms: string[]; example?: string }
  supports: { id: string; label: string }[]; supportedBy: { id: string; label: string }[]; sources: string[]
}
const records: ConceptBase[] = import.meta.env.VITE_FOUNDER_PREVIEW === '1'
  ? Object.values(import.meta.glob<{ records: ConceptBase[] }>('../content/generated/concept-base.json', { eager: true, import: 'default' }))[0]?.records ?? []
  : []
const byId = new Map(records.map(r => [r.conceptId, r]))
export const conceptBase = (id?: string) => (id ? byId.get(id) : undefined)
