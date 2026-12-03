// Atlas navigation IDs, not canonical concept IDs.
export const domains = [
  {
    "id": "01",
    "name": "Nature & living systems",
    "lens": "Observe living systems; compare observations and biological explanations; avoid disturbing animals."
  },
  {
    "id": "02",
    "name": "Physical world & science",
    "lens": "Use observations, measurements and testable models; distinguish model from reality."
  },
  {
    "id": "03",
    "name": "Mathematics & patterns",
    "lens": "Use examples to build intuition, then reasoning or proof; examples alone do not prove a general claim."
  },
  {
    "id": "04",
    "name": "Language & literature",
    "lens": "Examine language in context; distinguish textual evidence, convention and interpretation."
  },
  {
    "id": "05",
    "name": "History, geography & culture",
    "lens": "Compare dated sources, material evidence and perspectives; distinguish tradition from documented events."
  },
  {
    "id": "06",
    "name": "Arts, music & movement",
    "lens": "Explore form, technique and interpretation; distinguish documented context from personal response."
  },
  {
    "id": "07",
    "name": "Making & technology",
    "lens": "Explain mechanisms, constraints and trade-offs; use safe prototypes and test results."
  },
  {
    "id": "08",
    "name": "Body, health & wellbeing",
    "lens": "Use reliable health evidence; do not diagnose or recommend treatment; seek qualified guidance."
  },
  {
    "id": "09",
    "name": "Relationships & Heartful Communication",
    "lens": "Distinguish observed actions from inferred feelings; respect consent and boundaries."
  },
  {
    "id": "10",
    "name": "Practical life & financial literacy",
    "lens": "Use concrete quantities, constraints and trade-offs; avoid personalized financial advice."
  },
  {
    "id": "11",
    "name": "Society, ethics & service",
    "lens": "Distinguish laws, facts, values and arguments; consider perspectives without excusing harm."
  },
  {
    "id": "12",
    "name": "Self-inquiry & inner awareness",
    "lens": "Invite voluntary reflection; distinguish experience, interpretation and empirical claims; no inner-state scoring."
  }
] as const
export type DomainId = typeof domains[number]['id']
export type InquiryRecord = { question: string; domain: DomainId; answer: string; mechanism: string; evidence: string; uncertainty: string; source: string; next?: string; status: 'draft' | 'reviewed' }
export function retrieveReviewed(question: string, domain: DomainId, records: readonly InquiryRecord[]) {
 const normalize = (s: string) => s.trim().toLowerCase().replace(/[?!.]+$/,'').replace(/\s+/g,' ')
 return records.find(r => r.status === 'reviewed' && r.domain === domain && normalize(r.question) === normalize(question) && [r.answer,r.mechanism,r.evidence,r.uncertainty].every(s=>s.trim()) && /^https:\/\//.test(r.source))
}
export function inquiryPlan(question: string, domain: DomainId, records: readonly InquiryRecord[], willing = true) {
 if (!willing) return { kind:'pause' as const }
 const lens = domains.find(d=>d.id===domain)?.lens
 const record = retrieveReviewed(question,domain,records)
 return record ? {kind:'answer' as const,record,lens} : {kind:'gap' as const,lens,message:'No reviewed explanation matches this question yet. Keep it open; do not guess.'}
}
