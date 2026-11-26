# Roadmap

This roadmap records current scope and proposed work. Order the next changes using evidence from family use.

## Version 0.1 shipped

- Responsive Today, Observe, Wonder, Explore, and Discovery Library screens.
- Rotating daily observation prompts, ordinary-material activities, and sample entries.
- Browser-local records, linked questions, inquiry notes, and optional image attachments.
- Production build passed. Automated checks covered creating and revisiting entries, discovery filtering, and persistence on a fresh load.
- The private preview is deployed. Live mobile layout and photo upload still need hands-on verification.

## Next validation

- Try a short observation and exploration with a parent and six-year-old. Note which prompts lead to looking, talking, making, or a follow-up question.
- Run the journal flow on a phone and desktop, including choosing a photo or drawing, saving it, and reopening the entry.
- Use that feedback to decide which prompt, screen, or step to simplify first.

## Later candidates

- Evaluate whether families need editing, export, or backup as their journals grow.
- Revisit accounts, database storage, and cross-device access if families need them. Plan how existing browser-local journals would move before changing storage.
- Explore optional AI-assisted inquiry after identifying where families need more help choosing what to observe or try.

After significant work, record the actual status and verification here and add the corresponding decision to [DECISIONS.md](DECISIONS.md).

## Proposed UX correction — pending review

Replace the eight simultaneous exploration fields with one authored invitation, optional note, alternative and pause. Keep questions available after exploration. Preserve v1 storage and offer attachments separately. This is a local pilot heuristic, not the developmental knowledge engine or AI. Build, browser regression, accessibility and family review pending. Jira LLC-5, LLC-23.

## Phase 2 — draft pedagogical intelligence
Pure enrich wrapper retains Phase 1 safety and consent gates. Six age-band observation variants, English intent heuristic, exact-band approved-only retrieval, readiness/depth filtering, foundation/discovery metadata, optional resource language/rights/safety checks and world/thinking/self dimension. Three draft candidate offerings and one original draft resource are NOT published; tests use synthetic approval only. No full inventory import, graph, curriculum mapping or factual answer generation. UI adds optional readiness under parent disclosure; no resource display until reviewed content integration. Static review: full build/browser tests still required; journal slots unchanged, attachment path outside selector and draft navigation loss remain open. 14 new acceptance tests authored, not executed in this phase. PR #5; LLC-5/6/8/13/15/17/36. Long-term age scope 0–18, existing pilot scope unchanged.

## Phase 3 — staging infrastructure (draft)
Notion mathematics source rows exported to content/staging/math-source.json: 394 concepts, 1784 targets, 673 candidate supports edges; raw rows and fetched-document line locators preserved. importRows normalizes into namespaced draft records, validates references and cycles, and release filters approved records only. No authenticated approval, manifest hashing, transactional publication, rollback or full supplemental migration yet. Source snapshot not connected to live retrieval. Inquiry attachments now gated by recording permission and privacy notice; unload warning exists but hash navigation and async attachment race require browser verification. Combined test suite authored; execution and full build not verified in this session. PR #5 remains draft.
