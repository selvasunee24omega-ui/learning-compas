# Part B — Engine contracts v0.1
Status: proposed, not runtime implementation. Baseline f05e040500232798e6760edc1d93a65750a8d5ef; LLC-38, LLC-56, LLC-58, LLC-59. Preserve PR25 architecture review and all pilot gates.

## Contract register
| Port | Input | Output | Invariant |
|---|---|---|---|
| InquiryDecision v1 | parent observation, explicit intent, readiness, willingness, safety hold | answer / invitation / pause / gap / safety | no forced progression; safety and refusal take precedence |
| KnowledgeRepository v1 | canonical concept or question, locale, band, release version, as-of date | reviewed evidence with provenance or gap | both question and resource retrieval enforce review and freshness; no draft fallback |
| ContextSelection v1 | parent-confirmed historical moment IDs and current inquiry | selected historical context | no inferred child traits; no automatic transfer |
| ExpressionSelection v1 | concept, chosen modality, willingness, available materials | optional reviewed offering or none | no forced activity or invented materials |
| JournalRepository v1 | local revision, validated mutation | updated revision or typed conflict | preserve IDs, voice, links, dates; no silent loss |
| ModelGateway v1 | purpose, consent scope, minimal approved context, model version | structured candidate or typed failure | never grants editorial approval; no live provider assumed |
| ConsentPolicy v1 | verified principal, purpose, scope, expiry/revocation | allow/deny | deny by default for external child-data transfer |
| AnalyticsSink v1 | allowlisted event and coarse nonidentifying attributes | accepted/rejected | no child text, rankings, or hidden profiling |

## Shared boundary rules
Use explicit versioned DTOs and runtime validation. Distinguish absent, declined, unknown and invalid. Errors: invalid, conflict, unauthorized, unavailable, quota, unsupportedVersion. Do not conflate app knowledge gap with scientific unknown. Dates of journal events remain date-only where originally recorded; freshness receives explicit as-of date in tests. Signed content is separate from family data. No database/provider selection or cloud migration authorized.

## Acceptance matrix
- B03: contract schema validation, malformed input rejection, compatibility fixtures, deterministic pure-policy tests.
- B04: approved-only retrieval, provenance, ambiguous match abstention, both retrieval entry points, stale civic claims, signed release and withdrawal.
- B05/B06: optional invitations, safety hold, child-owned question continuity, context relevance and modality diversity.
- B07/B09: revision conflict, backup validation parity, tenant isolation, consent revocation, deletion/export, shared-device privacy.
- B08: synthetic evaluation cases, versioned datasets, reproducible metrics, no personal child records.
- B10: event allowlist, rejection of free text, aggregation and retention policy review.
- B11: pinned build/unit/browser/signed fixtures, manual accessibility and end-to-end journey evidence.

Implementation order: pure schemas and adapters first; retain current browser adapter; migrate only after compatibility and privacy approval. This register proposes interfaces, not claims of existing services. Human engineering review required.
