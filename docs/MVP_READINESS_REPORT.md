# Living Learning Compass MVP integration readiness

**3 December 2026 · Engineering verification passed. Pilot readiness remains blocked.**

The candidate remains India-first, parent-facing, and intended for ages 6–9 with flexible readiness. This phase synchronized the integration branches, corrected two accessibility defects, and audited the frozen scope. It adds no feature families. No production merge or deployment occurred. Scope authority is [Issue #23](https://github.com/selvasunee24omega-ui/learning-compas/issues/23).

## Source and integration evidence

| Evidence | Exact commit or result |
| --- | --- |
| Starting audit head, [PR #24](https://github.com/selvasunee24omega-ui/learning-compas/pull/24) | `e68a1f6b8f972990c4bf0e8c6db3baad61b7941b` |
| Incoming implementation head, [PR #20](https://github.com/selvasunee24omega-ui/learning-compas/pull/20) | `327973f2e828f09031f86b73894ab9533ec5f92d` |
| Shared ancestor | `07e3c90ddc3293ae7f1866092db7001b8fe51127` |
| Synchronized audit branch | `f6289cfa9102f5e8c7145a9a66ee04afd61168c3`, two-parent merge, no conflicts. The tree differed from PR #20 only by the four audit documents. [Verify job](https://github.com/selvasunee24omega-ui/learning-compas/actions/runs/47097346816/job/144221730799) |
| Tested implementation with accessibility fixes | `88f2b768bb668c409fa9e217b53bc696ae48cb73`. Darkened Today eyebrow text and gave the journal filters a named group. [Verify job](https://github.com/selvasunee24omega-ui/learning-compas/actions/runs/47097647605/job/144222767318) |
| Preserved documents | [Consolidation](MVP_CONSOLIDATION.md), [canonical reconciliation](MVP_CANONICAL_UX_RECONCILIATION.md), [screen traceability](MVP_SCREEN_TRACEABILITY.md), [verified baseline](MVP_VERIFIED_BASELINE.md). All four are byte-identical to PR #24's starting head. |

PR #20 already contains overlapping Living Wonders and journal continuity behavior. [PR #19](https://github.com/selvasunee24omega-ui/learning-compas/pull/19) at `edf58616d5f266c6dfdbcaa565ece48ba4ea0fc2` remains separate. This audit verified recall, archive/restore and legacy continuity on the candidate without importing its separate code. [PR #22](https://github.com/selvasunee24omega-ui/learning-compas/pull/22) at `ad0fa1fc1ecd0872eac69ad4f5666c344fe8dc61` also remains separate. Existing safety and evidence policies were exercised. Advanced civic/media expansion has no release decision in this phase.

## CI and regression results

The two integration runs completed successfully. The counts below are from the exact tested implementation and were corroborated locally with the Playwright-pinned Chromium. Full individual unit/subtest names, browser names, step results, and durations are in the [final GitHub job log](https://github.com/selvasunee24omega-ui/learning-compas/actions/runs/47097647605/job/144222767318).

| Stage | Result |
| --- | --- |
| `npm ci`, `npm run build` | Passed. Type check, compiled content and production bundle built. |
| `npm test` | 101 passed, 0 failed, 0 skipped, 0 cancelled, 0 todo. |
| `node scripts/import-math.mjs` | Passed. 394 concepts, 1,784 offerings, 673 edges. Source SHA-256 `20f6dfee760e48e4102c8e7121936f92331e8d2e9b8b1f3753ca2537780cde9b`. Counts are import/provenance evidence. |
| `npm run validate:toolkit` | Passed schema checks for 12 GIC-001 and 13 GIC-002–007 staged records. Schema validity does not confer editorial approval. |
| `npx playwright install --with-deps chromium` | Passed in hosted CI. Local installation needed a writable `PLAYWRIGHT_BROWSERS_PATH`. |
| `npx playwright test` | 20 passed, 0 failed, 16 gated skips. The skips require the isolated signed fixture build. |
| `node tests/run-toolkit-browser.mjs` | All 16 gated cases passed, 0 failed or skipped. Synthetic signed content built, withdrawal was rejected, and restricted fixture content was absent from the default bundle. |
| Inherited `journal-review.cjs` and `adaptive-inquiry.cjs` | Both passed separately at 390 and 1280 px, in CI and locally with the pinned browser. One local system-Chromium run timed out waiting for a stale-tab alert. The first pinned rerun on the merge and the final pinned and hosted runs passed. Treat the earlier timeout as an observed environment-dependent result, with cause undetermined. |

### Browser scenario results

| Scenario | Result |
| --- | --- |
| Question save and revisit, corrupt-journal recovery, exploration draft reload | Each passed once |
| GIC-001 encounter, optional depth and pause | Passed at 390 and 1280 px |
| GIC-001 v2 Think Together, exact refinement, direct explanation and decline | Passed at 390 and 1280 px |
| Private inner offer leaves journal unchanged | Passed at 390 and 1280 px |
| Living Wonders recall, archive, restore and legacy preservation | Passed at 390 and 1280 px |
| Invalid optional wonder metadata; invalid understanding revision | Each passed once with original data retained |
| Understanding journal voluntary recording, recall and privacy deletion | Passed at 390 and 1280 px |
| Journal erasure confirmation and reload persistence | Passed at 390 and 1280 px |
| Backup restoration validation and confirmation | Passed at 390 and 1280 px, including stale confirmation, duplicate/orphan validation and stale draft cleanup |
| Failed journal deletion preserves records and drafts | Passed once |
| Signed initial experiment and later project; GIC-001 feedback and resource switching | Each passed at 390 and 1280 px in signed run |
| Signed GIC-002, 003, 004, 005 and 006 contextual experience | Each passed at 390 and 1280 px in signed run |
| Signed GIC-007 deep branching, drafts and journal | Passed at 390 and 1280 px in signed run |

## Safeguards and release blockers

| Area | Verified | Remaining gate |
| --- | --- | --- |
| Privacy | Journal reads/writes use browser-local storage; drafts have separate session keys. A synthetic saved-word canary was absent from request URLs and bodies during save and reload at both widths, with zero non-GET requests in that smoke flow. Privacy copy warns about shared browser profiles, export handling, and clearing browser data. Private inner offer left the journal unchanged in both browser tests. | The app requests Google Fonts stylesheets. The canary scope does not cover external resource visits, and this is no legal or privacy certification. Validate parent consent and withdrawal, shared-device handling and the family/child separation requirement before a pilot. |
| Journal lifecycle | Create, edit, reload, links, exact words, legacy notes, draft recovery, validated backup preview/cancel/replace, quota failure and explicit deletion were exercised. Temporary learning keys are cleared in the current tab after successful restore/delete; unrelated keys survive. | Open tabs and downloaded copies have separate lifecycles. Potential concurrent writes where Web Locks are unavailable and general per-record deletion are open coverage or scope items. Corrupt storage must continue to be recoverable without rewriting it. |
| Accessibility | Automated axe-core 4.11.1 WCAG 2/2.1 A/AA smoke on Today, Observe, Wonder, Explore, a sample inquiry and Library, at 390 and 1280 px. The initial audit found four Today text contrast failures in each viewport (4.14:1–4.32:1) and a journal filter ARIA review item. After the patch, all 12 route/viewport observations returned zero violations or incomplete items and no horizontal overflow. Browser suites also exercised keyboard activation and resource return focus. | Manual screen-reader, zoom, touch-target, reduced-motion, and low-bandwidth checks remain. Automated scans do not certify WCAG conformance or real-device usability. |
| Child-led inquiry | Tests exercise exact child wording, optional single moves, voluntary save, direct explanation on request, parent mediation, decline/rest, no forced reflection, reviewed fallback, signed nested resources and continuity. Policy tests cover evidence, safety precedence, consent and declined pathways. | Heuristic safety and language relevance require safeguarding review, especially for unforeseen phrasing, distressed children and India-specific/home-language contexts. No evidence of independent family acceptance. |
| Content and provenance | Schema, synthetic signature/withdrawal and reviewed-or-absent behavior passed. The approved pedagogy and candidate manifest were reconciled below. | All 24 LLC-45 encounters remain draft/release-blocked. Complete independent subject, pedagogy, cultural/accessibility, rights/link, age and safety review, stable offering IDs, real reviewer/signature and withdrawal evidence, and per-encounter runtime verification before pilot use. |
| Canonical UX and policy | All 85 candidate IDs are mapped below. Core contextual paths have evidence. | Confirm the pilot release boundary for accounts/child separation, Atlas and Compass breadth, printable practice, intentions, journal search, saved resources and entitlement. Preserve the conditional and deferred register. The branch makes no scope decision for those items. |

**Pilot decision:** Keep the candidate in engineering review. The remaining approval is a decision on frozen MVP acceptance, especially child separation/consent, conditional UX delivery, and release of reviewed pilot content. Engineering can continue manual accessibility and per-encounter validation using synthetic fixtures. An actual family pilot requires approved content, informed parent consent and a withdrawal path. Record friction, ability to decline and resume, and comprehension without child identifiers or scores.

## Canonical UX registry reconciliation

The [canonical registry](https://app.notion.com/p/42bff1fabf1881b188bac4d7d6403dd9) contains 85 candidate views and states. Each ID below is accounted for at the tested commit. “Exercised” means the stated behavior ran in tests. “Partial” identifies a contextual implementation or reusable code with a remaining requirement. Fixture results establish shell behavior with synthetic signed data. Conditional items need a release decision, and deferred items remain recorded. These are evidence classifications, not design acceptance.

**Code anchors:** [App routes and forms](../src/main.tsx), [shared ExperienceShell](../src/experience-shell.tsx), [adaptive coordinator](../src/question-led/adaptiveDecision.ts), [journal adapter](../src/journal.ts), [toolkit release](../src/toolkit-release.ts), [browser cases](../tests/browser.spec.mjs).

| ID | Canonical view | Implementation and evidence |
| --- | --- | --- |
| A01 | Welcome | Partial · Today gives welcome and parent entry |
| A02 | Account access | Conditional · no sign-in screen |
| A03 | Parent orientation | Partial · optional parent guide on Today; no consent checkpoint or orientation-specific test |
| A04 | Child profile | Conditional · no child profile or per-child isolation |
| A05 | Learning context | Partial · context on Wonder and parent knowledge; no family learning-context setup |
| A06 | Preferences | Conditional · no preferences screen; contextual choices only |
| A07 | Family space | Conditional · one journal per browser origin/profile |
| A08 | Privacy and consent | Partial · orientation and journal disclosure, export and confirmed erasure; pilot consent workflow remains unverified |
| B01 | Today | Exercised in navigation smoke · Today and MomentToNotice; canonical density/first-run acceptance open |
| B02 | Capture wonder | Exercised · Observe/Wonder, exact words and optional details |
| B03 | Clarify context | Partial · inline context and Think Together; dedicated clarification screen absent |
| B04 | Resume inquiry | Exercised · Explore and journal resume, legacy/draft and under-test signed resource trail |
| B05 | Inspire me | Partial · Today invitation and Explore selection; no dedicated inspiration/Atlas browse |
| B06 | Intentions | Partial · optional discovery intention on Wonder |
| B07 | Intention detail | Conditional sequencing · no dedicated intention detail or management |
| C01 | Inquiry experience | Exercised · InquiryGuide and ExperienceShell across GIC fixtures; full pilot blocked |
| C02 | Guide me | Exercised · contextual Guide me and Think Together with decline/rest |
| C03 | For you | Exercised · For you / SubjectKnowledge and reviewed sky explanation; unsupported topics fail closed |
| C04 | Words | Exercised in signed shell · contextual Words; breadth depends on release content |
| C05 | Explore further | Exercised with synthetic signed resources · Explore further, no production catalogue evidence |
| C06 | Learning connections | Partial · contextual Learning connections/depth; comprehensive source/version overlay unverified |
| C07 | Remember | Exercised · optional Remember notes and voluntary understanding; no inferred mastery |
| C08 | Follow new wonder | Exercised · linked child-owned question and exact wording |
| C09 | Journey navigation | Exercised · signed GIC-007 back, focus, branch and draft state |
| C10 | Direct explanation | Exercised · direct sky explanation and age-appropriate depth; broader reviewed coverage open |
| C11 | Pause/revisit | Exercised · decline, pause and reload resume without required reflection |
| D01 | Domain overview | Gap · no domain overview route |
| D02 | Domain detail | Gap · no domain detail route |
| D03 | Strand detail | Gap · no strand detail route |
| D04 | Concept detail | Partial engine · reviewed knowledge retrieval; no dedicated concept view |
| D05 | Exploration selection | Gap · Explore chooses journal entries, not Atlas offerings |
| D06 | Search/filter | Gap · Wonder recall is not Atlas search |
| D07 | Related concepts | Partial engine · reviewed bridges and graph metadata; no related concepts browse |
| D08 | Content unavailable | Partial · contextual no-reviewed-coverage state; no Atlas screen |
| E01 | Living Library | Partial · contextual toolkit in inquiry; no standalone curated library |
| E02 | Book/story | Fixture-only · contextual book/story in reusable shell |
| E03 | Art | Fixture-only · contextual picture study; rights and catalogue release open |
| E04 | Music | Fixture-only · contextual music; rights and catalogue release open |
| E05 | Video/external | Partial · signed validation for materials/links; production video/external preview and no-autoplay coverage open |
| E06 | Experiment/activity | Fixture-only · contextual experiment, including initial option; no real catalogue approval |
| E07 | Field experience | Partial · signed contextual field categories; real safety/editorial review open |
| E08 | Saved resources | Conditional · no saved-resource shelf |
| F01 | Problem invitation | Partial · contextual problem invitation from engine/toolkit |
| F02 | Problem exploration | Partial · contextual exploration only; no sustained practice acceptance |
| F03 | Practice planning | Gap · no practice-planning view |
| F04 | Worksheet configuration | Conditional delivery gate · no worksheet configuration |
| F05 | Printable preview | Conditional delivery gate · no printable preview or offline PDF |
| F06 | Parent answer guide | Conditional delivery gate · no parent answer guide |
| F07 | Practice reflection | Partial · generic feedback/Remember; no evidence of practice-specific reflection |
| F08 | Project experience | Fixture-only · optional later project, synthetic signed browser case; advanced project management deferred |
| G01 | Expression invitation | Partial · optional expression invitation and release adapter; production backing open |
| G02 | Expression guidance | Partial · contextual expression guidance and vocabulary |
| G03 | Capture expression | Partial · optional local capture/artifacts; see attachment/offline constraints |
| G04 | Expression detail | Partial · journal renders saved artifact, no dedicated expression route |
| G05 | Expression collection | Deferred · rich collection/portfolio |
| H01 | Timeline | Exercised · library entries/filtering and understanding timeline |
| H02 | Inquiry detail | Exercised · inquiry detail, notes, links and legacy rendering |
| H03 | Branches | Exercised · child-owned linked branches and signed trail; no separate branch map |
| H04 | Wonders to revisit | Exercised · Living Wonders recall/archive/restore |
| H05 | Observation editor | Exercised · observation and legacy edit, synthetic images and quota recovery |
| H06 | Search | Partial · keyword wonder/understanding recall; no full journal search |
| H07 | Record management | Exercised in part · edit, export, validated restore, understanding deletion and confirmed erase-all; no general per-record delete or per-child boundaries |
| I01 | Learning landscape | Gap · no standalone Compass landscape |
| I02 | Essential foundations | Gap · no foundations view; foundation metadata in engine |
| I03 | Breadth | Gap · no breadth view |
| I04 | Conceptual depth | Partial · optional reviewed depth/bridge; no standalone depth map |
| I05 | Evidence | Partial · voluntary labeled notes/evidence in journal; no evidence dashboard |
| I06 | Curriculum reference | Partial · contextual connection and curriculum candidates; no verified board/edition view |
| I07 | Introduction methods | Gap · no introduction methods view |
| J01 | Inner Compass access | Partial · contextual private inner offer; no independent route |
| J02 | Parent reflection | Partial · parent noticing and optional reflection guidance |
| J03 | Communication guidance | Partial · contextual parent guidance; communication-specific acceptance open |
| J04 | Awareness practice | Exercised in part · private inner offer does not write journal |
| J05 | Private reflection | Deferred · dedicated private reflection journal |
| K01 | Settings | Gap · no settings screen |
| K02 | Accessibility | Partial · semantic controls and focus styles; contrast patched, screen reader and target size audit pending |
| K03 | Data management | Exercised · export, backup validation/replacement, erasure and recovery |
| K04 | Help | Gap · no dedicated Help screen; orientation and error copy only |
| K05 | Product feedback | Gap · experiential Remember is not product feedback |
| K06 | Safety intervention | Exercised in part · heuristic safety priority, unknown/review and policy tests; comprehensive safeguarding open |
| K07 | Loading | Partial · attachment processing; no other dedicated async/loading state |
| K08 | Error recovery | Exercised · corrupt storage remains intact, raw export, quota failure, missing entry state |
| K09 | Empty state | Partial · selected empty states; no consistent empty view for all collections |
| K10 | Draft recovery | Exercised · reload resume, legacy, stale saves and same-tab cleanup with restore/erasure |
| K11 | Usage/subscription | Conditional · no entitlement/subscription |

## 24 pilot encounters

The [canonical pilot manifest](https://app.notion.com/p/424ff1fabf1881dc9fffcc5cdf63546d) lists 24 unique LLC-45 draft encounter keys, each for ages 6–9 and each explicitly marked release-blocked. Its summary counts 15 primary candidates and 9 unresolved. The JSON rows contain 16 non-null candidate values, including biodiversity whose note says the interdisciplinary primary ID remains unresolved. Treat that code as a supporting link pending canonical reconciliation. Existing equal-groups and fractions offering IDs are draft. No per-encounter approval, signed release containing these 24, or completed consent-based family run was evidenced. The distinct Golden Inquiry Cases and Sun/particle policy tests are supporting regression evidence.

The draft review applied the [Master Charter](https://app.notion.com/p/421ff1fabf1881e784efd85fe58bfa2e), [approved decision policy](https://app.notion.com/p/423ff1fabf1881c5a34acf617ee5c7de) and [regression framework](https://app.notion.com/p/423ff1fabf1881a19395c475a6a70e5a). Each row identifies the pedagogical or safeguarding gate to retain. Across all rows, the implemented experience must offer one optional move, allow direct explanation on request or a stop, distinguish observation from interpretation, avoid inferred mastery, and keep any record voluntary and parent-controlled. The draft text review establishes those review targets. End-to-end run and independent editorial approval remain open for every row.

| Encounter key | Draft | Candidate concept | Pedagogy and safety review |
| --- | --- | --- | --- |
| `llc45:place-value` | Place value bundles | N18 | Concrete bundling and optional adult modelling; distinguish groups of ten from the digit and allow another representation. |
| `llc45:fractions` | Fraction folding | N58 | Equal-area sharing is observable; reconcile equal partitioning N58 with existing draft equivalence N64 before reusing the offering. |
| `llc45:leaves` | Leaf observation | SCI-LS-005 | Observation versus guess is explicit; use fallen leaves and avoid tasting. The Today leaf rubbing is only a related activity. |
| `llc45:ramp` | Toy ramp | SCI-FM-005 | One change, comparable release and repeat trials support fair testing; adult checks stable setup and a clear rolling area. |
| `llc45:story-prediction` | Story prediction | Unresolved | Child offers a clue and can revise; accept alternate narratives and familiar, accessible, rights-cleared text. |
| `llc45:paper-bridge` | Paper bridge | Unresolved | Child tests and revises a lightweight prototype; keep supports stable and avoid a universal ‘best’ design. |
| `llc45:equal-groups` | Equal groups | N41 | Concrete arrays make equal groups visible, with India-familiar transfer; N41 exists as a draft offering and the drawing resource is draft. |
| `llc45:kolam` | Kolam patterns | A04 | Invite a repeat unit and alternative sensory expression; avoid implying that all kolam traditions share the same patterns. |
| `llc45:length` | Measuring lengths | M11 | Compare directly before introducing the ruler; align zero and count intervals. Allow a nonvisual comparison method. |
| `llc45:tally` | Simple data tally | D07 | Single classification and one count per item; any transfer to a survey requires consent and minimal data. |
| `llc45:germination` | Seed germination | SCI-LS-006 | Locally familiar mung seeds and flexible revisiting; distinguish germination from later growth and avoid eating experiment materials. |
| `llc45:pitch` | Sound and pitch | SCI-WE-003 | Quiet comparison separates pitch from loudness; offer visual/tactile alternatives and no required listening performance. |
| `llc45:insulation` | Thermal insulation | SCI-EN-008 | Adult-only setup, safely lukewarm water and non-glass thermometer; respect uncertainty and controlled comparisons. |
| `llc45:moon` | Moon observation | SCI-ES-014 | Accept missed/cloudy days; compare sketches with a parent model and distinguish phases from Earth's shadow. |
| `llc45:story-retell` | Story retelling | Unresolved | Allow Tamil/English, gesture, drawing or drama and original wording; comprehension evidence stays optional. |
| `llc45:botanical-art` | Botanical art | Unresolved | Separate observed detail from artistic choice without scoring realism; use familiar plants and opt-in artifact saving. |
| `llc45:rhythm` | Original rhythm | Unresolved | Child chooses rhythm, rest and modality, with neither performance nor recording required; keep volume comfortable. |
| `llc45:recipe-scaling` | Recipe scaling | R02 | Familiar cold recipe supports proportional reasoning; adult handles food safety and dietary/allergy alternatives. |
| `llc45:shopping` | Thoughtful shopping | M34 | Fictional rupee budget and genuine trade-offs; no purchase, advertising, financial identifiers, or assumption that cheapest is best. |
| `llc45:listening` | Listening and turn-taking | Unresolved | Offer speech, AAC, gesture, silence or decline; no eye-contact or empathy/compliance inference. |
| `llc45:repair` | Collaborative repair | Unresolved | Only minor safe/willing disagreement; stop harm first, no forced reconciliation and no transcript. |
| `llc45:sensory-noticing` | Noticing surroundings | Unresolved | Offer one sense, movement or opt-out without forced touch, breath control, or attention scoring. Contextual noticing exists, not this approved offering. |
| `llc45:private-reflection` | A private moment with myself | Unresolved | Offline-only without app capture, analytics or proof; generic private-inner no-write test provides supporting evidence, not pilot sign-off. |
| `llc45:biodiversity` | Balcony biodiversity | SCI-EC-009 | India-appropriate balcony/courtyard option with safe ground-level access; no handling, climbing, pesticides, geolocation, or inference of absence. |
