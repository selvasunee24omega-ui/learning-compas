# Living Inquiry Response Quality Standard — LLC-63
Founder-approved direction, 2026-12-04. Engineering contract draft; not a release approval.
Tracking: https://livinglearningcompass.atlassian.net/browse/LLC-63

## Source-level reconciliation
- src/question-led/adaptiveDecision.ts already prioritizes safety, pause and direct reviewed explanation. Its return branches do not themselves expose a unified optional rich-response contract.
- src/experience-shell.tsx already renders Guide me, Words, Explore, For you, Learning connections, Remember and Follow a new wonder. Reuse these panels and existing collections; do not introduce a second independent shell.
- src/toolkit-release.ts already validates editorial metadata, joy, guidance, discovery, knowledge, connections, claims and signed approval. Preserve the reviewed-only boundary and withdrawal behavior. No draft content is runtime eligible.
- Further inspection of resource types, retrieval, UI callers, expression selection and existing tests is required before implementation.

## Contract
Inputs: exact question, parent-confirmed observations and context, optional evidence, readiness, willingness, explicit intervention preference, verified content pack. Distinguish evidence from inference; no inferred mastery or vocabulary deficit.
Output: primary intervention (safety, pause, question, explanation, demonstration, vocabulary, listening or reviewed-content gap), plus optional relevant resource references grouped by representation, practical exploration, story/humour, expression, living library, parent depth, vocabulary, learning connections, Inner Compass and child-owned continuation. References must resolve to approved, safe, contextually suitable content with provenance. No generated unreviewed resource or fabricated link. Missing categories are omitted, not filled with unrelated content.
Selection: safety and decline override enrichment; direct explanation on request; use existing intent, retrieval and readiness policies; rank by conceptual relevance, prerequisites, accessibility, cultural context and parent-confirmed preferences. Do not force a question or an activity. One immediate move with optional depth and clear return/pause. Journal writes remain voluntary; no child identifiers in fixtures.

## Reference case: same batter, different textures
Draft, de-identified, pending independent review and signing.
Question-only variant: invite process description or offer direct explanation if requested.
Context variant: child knows steaming, lacks words for tawa cooking. Offer griddle cooking / spreading, without assuming lack of understanding. Explain that fermentation creates gas bubbles; steam cooks thick batter in a moist environment, setting a porous structure; thin batter on a hot tawa loses moisture and can brown and crisp. Thickness, temperature and duration also matter. Compare uthappam as a counterexample to equipment-only reasoning.
Optional representation: original labeled cross-section of batter, idli and dosa, with accessible text alternative.
Practical: same batch comparison of idli, dosa and uthappam after cooling; adult handles all heat and steam; no raw batter tasting.
Story: fictional batter siblings meet uthappam, which challenges their equipment-only theory. Distinguish fiction from mechanism.
Expression: chef narration, comic, kitchen soundscape, dance, notebooking, or other contextually relevant reviewed options.
Library: reviewed food-science book or resource only; candidate titles require suitability and rights/link checks.
Parent depth: conduction, steam condensation, starch gelatinisation, evaporation, fermentation and browning. Branches: microbes, states of matter, food culture.
Stop/decline and follow-up must work without compulsory recording.

## Acceptance
Test question-only, context-rich, direct explanation, vocabulary support, pause, safety, missing/withdrawn content, accessible optional panels, journal continuity and unseen encounters. Revisit prior golden cases (dragonfly, Sun/fusion, ants, Olive Ridley, migratory birds, rocks, evening sky). Verify actual runtime outputs, not just schema or screenshots. Record commit, CI results, editorial evidence, manual accessibility and parent experience review. Do not merge or release solely on documentation or synthetic fixtures.

## Founder correction — 2026-12-07 (supersedes preference-first behaviour)
For ordinary safe inquiries, provide useful reviewed guidance immediately, without requiring a support-mode selection, readiness questionnaire or extra observations. Optional context enriches relevance; it is not a gate. Consider every previously approved response dimension: explanation, contextual questions, vocabulary, playfulness, living/reading/reference books, visuals, experiments, activities, projects, expression including music, painting, movement and notebooking, knowledge connections, history, culture, practical life, economics, creation, Inner Compass and continuation. Present applicable reviewed options in expandable sections; parent chooses what to open, one resource at a time. Do not fabricate missing content or expand MVP scope. Preserve safety, private-preview and decline overrides. Acceptance: question-only ordinary inquiry shows useful guidance before selection; optional context is nonblocking; relevant reviewed options discoverable; no draft exposure; pause and sensitive cases suppress enrichment. Audit coverage against existing specifications; missing implementation remains open.
