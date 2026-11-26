# Decisions

Record significant product and technical choices here. For each entry, add the date, what was decided, why, and what it means for future work. When a decision changes, add a new entry and link it from the earlier one.

## 2026-11-20 · Start with a family journal

The prototype centers on five screens that take families from noticing to revisiting. A six-year-old and a parent are the first use case within the broader 3–9 age range. This gives us a concrete way to evaluate language, pacing, and how much support a parent needs.

## 2026-11-20 · Use authored inquiry prompts for v0.1

Daily prompts and exploration questions are written into the app. This lets us test the inquiry sequence and its language directly. If AI is introduced, its first role should be helping the family decide what to notice or try next.

## 2026-11-20 · Use a static React and TypeScript app

Vite provides the development server and production build. A shared stylesheet handles the responsive journal interface, and hash-based navigation supports direct links without server routing. The private static preview uses the hosting service’s sign-in gate. The journal app itself uses no account setup.

## 2026-11-20 · Keep journal data on the device for the first prototype

The versioned browser storage adapter saves observations, questions, explorations, and resized attachments. This keeps the prototype usable without a journal backend. Entries are specific to the browser and site URL, and clearing site data removes them. A future storage change needs a migration path for existing journals.

## 2026-11-20 · Keep project guidance in the repository

Start feature work by reading the root guidance and the four project documents. Update the roadmap and decisions log after significant changes so future work starts from the project’s actual state and the reasoning behind it.

## 2026-11-26 · Draft deterministic inquiry selector
Use a pure typed local selector and original authored registry before AI. Unknown readiness is conservative; prior journal entries do not establish evidence or mastery. Preserve v1 journal slots. Safety keyword filtering is incomplete; no activity generation or external calls. Pending build and human review. PR #5.

## Phase 2 — draft pedagogical intelligence
Pure enrich wrapper retains Phase 1 safety and consent gates. Six age-band observation variants, English intent heuristic, exact-band approved-only retrieval, readiness/depth filtering, foundation/discovery metadata, optional resource language/rights/safety checks and world/thinking/self dimension. Three draft candidate offerings and one original draft resource are NOT published; tests use synthetic approval only. No full inventory import, graph, curriculum mapping or factual answer generation. UI adds optional readiness under parent disclosure; no resource display until reviewed content integration. Static review: full build/browser tests still required; journal slots unchanged, attachment path outside selector and draft navigation loss remain open. 14 new acceptance tests authored, not executed in this phase. PR #5; LLC-5/6/8/13/15/17/36. Long-term age scope 0–18, existing pilot scope unchanged.

## Phase 3 — staging infrastructure (draft)
Notion mathematics source rows exported to content/staging/math-source.json: 394 concepts, 1784 targets, 673 candidate supports edges; raw rows and fetched-document line locators preserved. importRows normalizes into namespaced draft records, validates references and cycles, and release filters approved records only. No authenticated approval, manifest hashing, transactional publication, rollback or full supplemental migration yet. Source snapshot not connected to live retrieval. Inquiry attachments now gated by recording permission and privacy notice; unload warning exists but hash navigation and async attachment race require browser verification. Combined test suite authored; execution and full build not verified in this session. PR #5 remains draft.
