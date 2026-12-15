# B04 — Reviewed knowledge retrieval architecture v0.1
Proposed; LLC-38, LLC-58, LLC-59. Baseline a60a41c. No external model or database approved.

## Existing capability
trustedKnowledge performs normalized exact question matching, unique concept/resource selection, approved safe English original-rights content filtering, claim revision and civic freshness checks. resourceKnowledge independently enforces review and freshness. The local adapter additionally scopes release, locale and band. This is deterministic retrieval, not yet vector RAG or generated answers.

## Target stages
1. Ingest Part A canonical concepts, source records, claims, relationships, activities and expression offerings into a quarantined staging catalogue.
2. Validate stable IDs, locale, rights, age relevance, claim type, provenance, review status and relationship integrity. Reject incomplete records. Editorial approval and signed release are separate from ingestion.
3. Build versioned lexical and concept graph indexes exclusively from authenticated released content. Later evaluate semantic embeddings on public reviewed content only; no family journal indexing.
4. Route question using explicit parent intent, willingness and safety. Normalize query; retrieve candidates by exact alias, lexical match, graph expansion and eventually semantic similarity.
5. Apply mandatory release, rights, safety, locale, band, freshness and withdrawal filters. Rank remaining candidates; ambiguous or unsupported matches abstain. Never use draft fallback.
6. Return structured evidence with claim IDs, source, resource ID, release version and uncertainty. Existing deterministic explanations remain default. Future model synthesis requires separately approved gateway, consent, grounded output validation and explicit failure handling.
7. Present one relevant invitation when appropriate; optional expression/library connections inherit the same provenance gates.

## Evaluation
Synthetic golden cases across domains, ambiguous aliases, misspellings, out-of-domain, stale claims, withdrawn releases, malicious source text, unsupported language, safety holds and refusal. Measure recall@k, precision@k, MRR, abstention precision/recall, provenance completeness, unsupported claim rate and latency. Compare exact baseline with lexical and hybrid candidates; do not set production thresholds before benchmark review. Hard gate: zero unauthorized/draft retrieval in test corpus. No child ranking or personal data.

## Delivery
B04.1 architecture and current inventory; B04.2 release-index schema and deterministic builder; B04.3 synthetic benchmark and baseline; B04.4 lexical/graph retrieval experiments; B04.5 semantic feasibility and privacy review; B04.6 gated integration and regression. Part A schema and signed release dependencies remain. Human review required before model/provider selection or pilot use.
