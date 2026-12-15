# FAC-10 infrastructure shortlist — provisional, not procurement

Option A: managed PostgreSQL plus integrated authentication/private object storage (e.g. Supabase). Candidate for low operational burden; validate server-side authorization, row-level security, private media, region, DPA, subprocessors, deletion/backup and commercial terms.
Option B: managed PostgreSQL plus independent API/auth/object storage. More portability and explicit control, more integration and operational work.
Option C: self-managed PostgreSQL and API/auth/storage. Maximum operational responsibility; not preferred for initial pilot without dedicated security operations.
Local-only browser storage is suitable for synthetic demonstrations, not accepted as production family isolation.

Provisional preference: PostgreSQL-compatible schema and provider-neutral API, evaluate A first; no vendor selection or paid purchase. Keep migrations in repository, avoid provider-specific domain model, test deny-by-default access at API/database/media layers. Verify actual current pricing, commercial licensing, India-region availability and applicable privacy obligations before approval. This document is an architecture comparison, not a verified vendor/legal assessment. No real child data until release gates pass.

Decision gates: existing project dependency register reconciliation, provider terms and data processing agreement, legal review, threat model, cost estimate for pilot and growth, exit/export exercise, synthetic security tests, founder approval for expenditure or material data processing commitments.
