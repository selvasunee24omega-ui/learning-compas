# FAC-09 production readiness gates

Verified family branch runs 47469496723 and 47469649016 succeeded. Combined PR #37 run 47469975020 pending at checkpoint. No production merge.

Recommended architecture (proposal, not vendor selection): trusted server API, relational database with composite family/child ownership constraints, authenticated caregiver sessions, private media storage, server-enforced authorization and consent per operation. Separate shared reviewed content from private child records. Do not trust client IDs, generation or consent. Use transactional writes, optimistic revisions, scoped deletion/export, encrypted transport/storage, restricted logs, backup restoration and deletion policy. Default deny. No child-content analytics or external AI transfer without separate review.

Before provider selection: compare managed relational/auth services and self-managed alternatives for India data handling, contractual terms, commercial licensing, subprocessors, retention, export portability, costs, security and operational burden. Record decisions in dependency register. No paid purchase or real data authorized.

Acceptance: real authenticated test accounts, cross-family and sibling access tests at API/database/media layers, consent withdrawal, stale tabs and async requests, shared-device cache clearing, independent exports/deletion, legacy migration quarantine, backup restore, manual accessibility and security review. Synthetic fixtures only until approved. Independent editorial signing and pilot encounter gates remain unchanged.
