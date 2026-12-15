# Roadmap

This roadmap records current scope and proposed work. Order the next changes using evidence from family use.

## Version 0.1 shipped

- Responsive Today, Observe, Wonder, Explore, and Discovery Library screens.
- Rotating daily observation prompts, ordinary-material activities, and sample entries.
- Browser-local records, linked questions, inquiry notes, and optional image attachments.
- Production build passed. Automated checks covered creating and revisiting entries, discovery filtering, and persistence on a fresh load.
- The private preview is deployed. Live mobile layout and photo upload still need hands-on verification.

## v0.1 journal improvements in review

- Guided Explore presents one prompt at a time, supports skipping and revisiting steps, and resumes a saved draft at the same prompt.
- Observe can save one sentence and an optional image immediately. Location, date, sensory details, surprises, and related questions are available under optional details.
- The library supports editing existing entries and downloading an image-inclusive JSON copy of the journal.
- The production build and Chromium checks at 390 px and 1280 px passed for keyboard navigation, quick capture, attachments, editing, legacy links, save and resume after reload, and export. Family use remains the next validation.

- Review follow-up adds direct prompt navigation when editing, guards against stale exploration saves, and explains the export’s restore limit. The browser regression script covers two-tab finishing, image processing and removal, storage quota recovery, and legacy records.

## v0.2 adaptive inquiry in review

- Offer a single optional invitation after a noticing or question. Families can change approaches, skip, save, or stop. Reported words can change the next suggestion.
- Save and revisit inquiry moments, including photos and drawings. Older eight-note explorations and their saved drafts remain available in the journal.
- Use deterministic recommendations in the browser. Test the rules with families before considering a service.

## Next validation

- Try a short observation and exploration with a parent and six-year-old. Note which prompts lead to looking, talking, making, or a follow-up question.
- Run the journal flow on a phone and desktop, including choosing a photo or drawing, saving it, and reopening the entry.
- Use that feedback to decide which prompt, screen, or step to simplify first.

## Later candidates

- Evaluate whether families need to restore a downloaded journal or move it to another device.
- Revisit accounts, database storage, and cross-device access if families need them. Plan how existing browser-local journals would move before changing storage.
- Explore optional AI-assisted inquiry after identifying where families need more help choosing what to observe or try.

After significant work, record the actual status and verification here and add the corresponding decision to [DECISIONS.md](DECISIONS.md).

## Proposed UX correction — pending review

Replace the eight simultaneous exploration fields with one authored invitation, optional note, alternative and pause. Keep questions available after exploration. Preserve v1 storage and offer attachments separately. This is a local pilot heuristic, not the developmental knowledge engine or AI. Build, browser regression, accessibility and family review pending. Jira LLC-5, LLC-23.

## Phase 2 — draft pedagogical intelligence
Pure enrich wrapper retains Phase 1 safety and consent gates. Six age-band observation variants, English intent heuristic, exact-band approved-only retrieval, readiness/depth filtering, foundation/discovery metadata, optional resource language/rights/safety checks and world/thinking/self dimension. Three draft candidate offerings and one original draft resource are NOT published; tests use synthetic approval only. No full inventory import, graph, curriculum mapping or factual answer generation. UI adds optional readiness under parent disclosure; no resource display until reviewed content integration. Static review: full build/browser tests still required; journal slots unchanged, attachment path outside selector and draft navigation loss remain open. 14 new acceptance tests authored, not executed in this phase. PR #5; LLC-5/6/8/13/15/17/36. Long-term age scope 0–18, existing pilot scope unchanged.

## Phase 3 — staging infrastructure (draft)
Notion mathematics source rows exported to content/staging/math-source.json: 394 concepts, 1784 targets, 673 candidate supports edges; raw rows and fetched-document line locators preserved. importRows normalizes into namespaced draft records, validates references and cycles, and release filters approved records only. No authenticated approval, manifest hashing, transactional publication, rollback or full supplemental migration yet. Source snapshot not connected to live retrieval. Inquiry attachments now gated by recording permission and privacy notice; unload warning exists but hash navigation and async attachment race require browser verification. Combined test suite authored; execution and full build not verified in this session. PR #5 remains draft.

## Encounter integration candidate

GIC-001 joins the regression suite for the existing ages 6–9 pilot. The review branch unifies the journal and inquiry screen and adds parent depth, expression and one-at-a-time resource rendering. Reviewed catalogue approval, browser matrix evidence and production release gates are tracked in [release readiness](RELEASE_READINESS_BLOCKERS.md).

The contextual toolkit review candidate adds three-level disclosure and signed pack ingestion. All 12 real GIC-001 candidates remain staged. Synthetic signed resources exercise the published code path and remain isolated from the default build.

GIC-001 v2 is the first Think together acceptance case. It covers a spontaneous daylight comparison, unexpected response, insufficient knowledge, optional question refinement, requested Earth rotation and tilt explanation, and stopping. Keep the signed-resource gate in place. Contextual human review, family validation, and GIC-002–004 retrofit are later review items.

The next review of GIC-001 includes switching between painting, book, music, and an experiment, resource-linked feedback, and returning to a saved pause. The released build still requires a trusted signed catalogue. Review across other Golden Inquiry Cases, mathematics and science, home-language scaffolding, and family usability validation remains open.

## Living Experience Shell v1 in review

- Use the same focused toolkit throughout nested experiences, with optional contextual guidance, vocabulary, deeper pathways, parent knowledge, learning connections, Remember and Follow a new wonder.
- Restore the previous experience and its drafts on return. Keep linked questions and their source resource references in the browser-local journal.
- Stage 13 GIC-002–007 candidates, including a GIC-007 path from the crude-oil inference model through geology, storytelling, the Cauvery, Kallanai and irrigation mathematics. The new catalogue requires trusted editorial approval. Test it with an isolated signed fixture.
- Pending release gates include independent editorial approval, suitability and access review for living books, curriculum mapping beyond the staged concept connections, family usability and assistive-technology validation.

## MVP integration stabilization

The audit branch includes PR #24’s journal and guidance changes and retains all four original audit documents. The full Verify workflow passed on the stabilized implementation. Pilot release remains blocked by editorial review and signed content for the 24 encounters, pilot consent and accessibility checks, and unresolved canonical UX acceptance gates. See the [MVP readiness report](MVP_READINESS_REPORT.md).

## Science matrix editorial staging (in review)

262 draft rows, inspection adapter and regression tests incorporated into unified draft PR #39 from PR #40. No runtime edges. Canonical runtime ID reconciliation, editorial approval, source rights and authorized release remain pending. English-only MVP; no scope expansion.

The unified candidate now has verified science staging and fail-closed retrieval coverage. The [integration evidence](SCIENCE_MATRIX_INTEGRATION.md) records file identity, test runs, unresolved identifiers, and the editorial release gates.

## Founder exploration acceptance

The unified candidate has four parent browsing doorways, Atlas label search within Interests, and independently expandable resource sections. Live canonical links and approved content remain behind editorial and signature gates. See the [screen crosswalk and access plan](FOUNDER_EXPLORATION_ACCEPTANCE.md).

## Local authenticated Family integration

The synthetic local preview connects parent sign-in, Family, Journal and Living Timeline to the verified identity adapter and PostgreSQL authorization. Continue through reviewed email and Google configuration, independent security review, migration authorization, private media, real reviewed timeline content, and founder acceptance before considering a pilot. See [Authenticated Family integration](AUTHENTICATED_FAMILY_ACCEPTANCE.md).

## Knowledge and editorial readiness

The review packet reconciles the existing 24 pilot encounters, 123 Atlas candidates, 262 Science Matrix rows and resource clearance inventory. Independent subject, pedagogy, safeguarding and rights approval remain pending. Use the [editorial readiness report and founder queue](EDITORIAL_READINESS_REPORT.md).

## Founder-alignment fixes (14 Dec 2026)

- Media capture is off in the browser journal; saved photos remain removable. Browser tests `journal-review.cjs` and `adaptive-inquiry.cjs` now assert that no image input is offered.
- Facilitation moves are gated by the Living Thinking Practices registry at runtime. Unit tests went from 284 to 287, all passing; the build passes. The browser suites still need a CI run.

## Notion knowledge import (14 Dec 2026)

- Merged PR #41 (question collection) into the unified candidate. Closed 22 superseded PRs.
- Importer and visual arts: 135 authored question records (R2.2-B2a–B2e, all 135 ART-SUB keys) staged as draft and visible in founder draft preview. 299 unit tests pass. Remaining registries are listed in [NOTION_KNOWLEDGE_IMPORT.md](NOTION_KNOWLEDGE_IMPORT.md).

## Music and movement registries (14 Dec 2026)

- 114 more authored records staged as draft: music R2.2-B3a–B3d (79) and movement R2.2-B4 (35), with review-local IDs under existing candidate parents. Founder draft preview now answers "What is a raga?", "What is a chord?" and "What is Bharatanatyam?".
- Word-sense guard widened for music and movement vocabulary; aliases separated from vocabulary. 303 unit tests pass; the natural corpus stays at 18/24 draft and 6/24 released with no wrong matches.
- Next: B5 theatre and B6 craft, then history and language 6–9 (LLC-90).

## Theatre and craft registries (14 Dec 2026)

- 69 more draft records: theatre R2.2-B5 (33) and craft R2.2-B6 (36). All arts registries are now staged (318 records). Founder preview answers "What is a puppet?", "What is kolam?", "What is Kathputli?" and "How does chain stitch work?".
- Word-sense guard extended (set, conflict, tension, border, character…): "Why is there tension in my family?" stays a gap, never weaving. 305 unit tests pass; corpus unchanged at 18/24 draft and 6/24 released.
- Next: history and language 6–9 (LLC-90).

## Science in a child's words (14 Dec 2026)

- Science already had 137 concepts with one authored draft question each; what failed was matching children's everyday words. 21 everyday-alias rows for founder review (LLC-91), plus irregular-plural and comparative handling.
- Child-phrased science questions answered in draft preview: 29/30 on the tuned set and 11/20 on a held-out set (from 2/20). The 24-case corpus is unchanged. 309 unit tests pass.
- Next: language 6–9, practical life, relationships and self-inquiry (the remaining LLC-45 pilot domains), then history, society, making and health.

## Thinking questions (14 Dec 2026)

Shipped on the integration candidate: inquiry-kind questions, starting question, follow-ups, parent answer first, draft question sets for 17 corpus inquiries. Draft preview: 21 of 24 inquiries return questions (was 18), every one with a starting question. Remaining: founder and independent review of the draft sets; author sets for the remaining science and maths concepts in the same style; self and relationship inquiries need a founder decision and qualified review; the parent-facing screen for the collection.

## Language 6–9 (14 Dec 2026)

- 45 Atlas L2.3 language offerings staged as draft, with drafted question candidates (founder review) and 17 everyday-word aliases (rhyme, spell, poem, full stop, chatbot…).
- 11 of 15 child-phrased language questions now get a collection, including both LLC-45 language pilot topics (story prediction, retelling). Remaining gaps: script differences, dialects, decoding long words, homographs.
- Engine: possessives no longer echoed in prompts ("about my handwriting"); a verb is never used as the topic ("about spell"); a matched concept with no questions is reported as a gap.
- 314 unit tests pass; the 24-case corpus is unchanged.

## LLC-45 pilot encounters wired into the preview (14 Dec 2026)

- All 24 pilot encounters now reach families' questions in draft preview, using their own invitation questions verbatim. Relationship and self-inquiry encounters show only their authored invitation.
- What Notion does not hold yet: authored inquiry questions for relationships (12 REL), self-inquiry (13 INR) and practical life (13 LIF) beyond one starter each and the pilot encounters. These need founder authorship or approval to draft, and safeguarding review for REL/INR.
- 319 unit tests pass; the 24-case corpus is unchanged; held-out science 12/20.

## History and geography 6–9 (14 Dec 2026)

- All 74 Atlas H2.2 specifications are staged as draft. Each is joined with its H2.2-R corrected instruction and acceptance overlay, and its own parent prompt is its question.
- Child-phrased history questions: 0/18 before, 13/18 after on a set written before the import. 25 everyday-word alias rows are for founder review.
- Engine: people (Paati, Thatha, friend…) are never the topic of a question, and the shared "our" is kept.
- The 24-case corpus now answers 19/24: "Why do people have different jobs?" reaches livelihood geography. 323 unit tests pass.

## Relationships, self-inquiry, practical life (14 Dec 2026)

- 38 drafted question sets, one per Atlas REL, INR and LIF key, for founder review. 14/17 family-style questions get a collection, showing only the drafted questions with safeguards.
- Person-struck messages ("my brother hit me") now go to safety. 336 unit tests pass; draft corpus 21/24.
- Next: society (D11, 29 specifications), making (D07), then health with a qualified reviewer.

## Society 6–9 (14 Dec 2026)

- All 29 Atlas social sciences R3 specifications are staged as draft, covering politics, economics, sociology, psychology and philosophy. They supply the parent knowledge, a fictional invitation and the misconception.
- On family questions written after the aliases, 6 of 14 reach a society concept, up from 0; the others get the engine's open questions. A first set, which was used while writing the aliases, reached 14/16, so that figure is not independent.
- 341 unit tests pass; the 24-case corpus is unchanged.

## Practical making 6–9 (14 Dec 2026)

- 36 Atlas D07 explanatory seeds (materials, structures and machines, energy and control) staged as draft, with verbatim definitions, section safeguards and 3 golden inquiry questions.
- Family machine questions: 14/16 on the set used while choosing terms; 4/10 on a fresh set. 344 unit tests pass.
- Engine wording issues seen in probes ("When is a nail sharp not at one end?", "why there beams are of light") were fixed the same evening; see FOUNDER_QUESTION_COLLECTION_REVIEW.md.

## Family isolation acceptance (14 Dec 2026)

- `tests/family-isolation-acceptance.test.mjs`: 11 tests, one per case in the 5 Dec decision, all passing.
- The server, database and browser isolation test now runs in CI (workflow "Family isolation (server, database, browser)").
- Requirement map and remaining gaps: `docs/FAMILY_ISOLATION_ACCEPTANCE.md`.

## Hosting and Think Together (14 Dec 2026)

- Think Together (#57) merged with founder approval.
- GitHub Pages preview workflow added (founder approved). It is public but not indexed, and browser-local only. Enabling it takes two one-time repository settings (Pages source "GitHub Actions"; allow the integration branch in the github-pages environment).

## Think about it together in the app (15 Dec 2026)

- The Wonder screen runs the question collection and Think Together. Checked at 390 px and 1280 px in the viewer, plus a CI browser test at both widths.
- Founder review build: a draft-knowledge switch that loads drafts as a separate file; the family build contains no drafts.
- Next: keep a Think Together conversation in the journal (needs a planned journal migration), and founder review of the flow on her phone.
