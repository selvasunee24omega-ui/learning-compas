# Natural inquiry acceptance — failed pedagogical gate

Run 48530467790: 24 cases; 13 gap, 5 candidate, 4 safety, 1 follow-up-unvalidated, 1 pause. All five question arrays empty for every case. Technical workflow success is not pedagogical success. Synthetic signed fixture only, not full KB.

Corrective priorities:
1. Separate concept mention from question intent and disambiguate entities (dragonfly egg must not resolve to hen eggshell). Do not simply relax exact matching.
2. Distinguish theoretical electricity and plastic transport questions from dangerous actions; retain socket and bleach safety and combined-context checks.
3. Retrieve authenticated knowledge and reviewed contextual questions for resolved concepts, with provenance; report unsupported content explicitly.
4. Validate follow-up interpretation and preserve pause; never fabricate a child's hypothesis or treat it as fact.
5. Evaluate vocabulary, optional resources, cross-domain connections, expression, creation and inner inquiry against founder acceptance criteria.

No release approval. No production changes. Private mobile access and Jira/Notion reconciliation outstanding.

## 14 December 2026 — corrective work on `engine/question-collection`

Priorities 1–3 addressed for the MVP question collection; priority 4 is future scope under the 10 December interaction decision.

1. Concept mention: `conceptMention.ts` matches reviewed terms inside the inquiry (order-free, plural-aware), prefers the longest specific term, abstains when a noun modifies a single-word term (dragonfly egg no longer resolves to the hen eggshell), ignores generic words alone, and reports ties as ambiguous. Existing exact `reviewedConcept` is unchanged for other runtime paths.
2. Safety: knowledge questions about everyday hazards pass (electricity, plastic in the ocean); dangerous self-directed actions (touch a socket, drink bleach, how to touch a live socket) and severe topics stay blocked; statements and activity contexts keep the strict screen. Hazard topics drop hands-on prompts and add a parent note.
3. Grounded collection: `questionCollection.ts` returns authored questions first, then original LLC prompts by internal practice (core, concrete-topic and knowledge-base-relevant practices only), with provenance and status. Released mode uses approved records only; draft preview is founder-lab only and labels every item draft.

Results (local run, same 24 cases): released fixture 6 of 24 with questions (was 0); draft preview with staged science, maths and alias candidates 18 of 24. Remaining gaps: insects and animals (nature of science), musician income, jobs, jealousy (no structured knowledge; no inferred emotion). Composed questions are scaffolding, not the quality bar; authored concept-specific questions are. See FOUNDER_QUESTION_COLLECTION_REVIEW.md. No release approval, no production change.
