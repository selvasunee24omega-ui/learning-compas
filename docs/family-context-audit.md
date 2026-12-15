# FAC-01 initial architecture audit

Founder requirement: multi-child MVP, at least three profiles, stable identity across developmental bands, parent-mediated access. Inspected integration/mvp-consolidation-audit journal.ts, main.tsx, inquiry.ts, pedagogy.ts, question-led/adaptiveDecision.ts. This is a scoped source audit, not exhaustive repository or security verification.

Findings: journal is a single browser-local store, no child ownership field, legacy backup and sample fallback. main.tsx uses sessionStorage drafts keyed by inquiry/source, not verified child scope; React state includes drafts, photos, notes, recalled moments and navigation. Existing familyId in inquiry UI is not evidence of account identity. InquiryContext already supports six age bands plus unknown and readiness; pure inquiry and pedagogy retrieval can remain shared, but callers must supply correct child context. Adaptive continuity and familiarity are private child-specific inputs. Timeline PR #34 remains separate and gated.

Required boundaries: authorized family membership and child entitlement; child-scoped journal, drafts, media, recall, recommendations, expressions, timeline, export/import/delete and cache; clear state and cancel stale operations on switch; deny cross-family and unauthorized scope; no automatic legacy ownership assignment or sample migration. Shared educational catalog stays separate. No child account required for MVP. Stable IDs independent of age band. Explicit shared activity association per child only.

Next audit remaining storage/network/AI/telemetry and active branches, reconcile existing privacy work; define data and authorization contract before selecting persistence implementation. No runtime changes or tests in FAC-01 initial checkpoint.
