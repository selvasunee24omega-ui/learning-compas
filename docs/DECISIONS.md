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
## 2026-11-20 · Resume guided exploration from the saved prompt

Show one authored prompt at a time so families can pause between observations. Save for later records the current prompt and all notes on the exploration itself. Finishing updates the same record and can add a follow-up question. Existing explorations retain their original eight note positions and are treated as complete unless they have a saved prompt. The [adaptive inquiry decision](#2026-11-20--choose-one-invitation-from-the-childs-words) supersedes this flow for new inquiries.

## 2026-11-20 · Make details optional and preserve links during edits

Quick capture needs one sentence and can include an image. Families can expand details when they want to capture more. Edits keep original record IDs and existing links. A linked question is a journal entry in its own right, so clearing a note keeps the question entry. New exploration follow-ups have an explicit link. Adding a follow-up to a previously empty prompt creates a linked question. Older unlinked follow-up text has no reliable identity to match automatically, so editing it keeps it in the exploration.

## 2026-11-20 · Offer a browser-local journal export

Keep the existing storage key and add draft metadata as optional fields. Export a versioned JSON snapshot with all records, relationships, and stored images. The file is a portable copy. The library explains that this version cannot restore the file. Import and cross-device sync remain future decisions.

## 2026-11-20 · Protect exploration drafts across tabs

Use a browser storage lock where Web Locks is available to serialize journal writes. An exploration form keeps the version it opened with so a save can detect a change made in another tab. If a save conflicts or storage fills up, keep the edits on screen and show a message. Completed explorations can jump directly to a prompt and save all notes from any step.

## 2026-11-20 · Choose one invitation from the child's words

New Explore sessions use a transparent browser-local suggestion engine. It accepts the child's words, prior moments, skipped invitations, and an optional parent choice. It returns one invitation with a short reason, or a pause when that approach has run out of invitations. It never writes an observation or answer for the child. The engine boundary gives a future consent-based service a place to integrate while the family keeps control of the invitation and their data.

Store adaptive inquiries as an optional collection under the existing journal key. The absence of the collection means the original journal has no adaptive entries. No rewrite is needed when reading older data. Each inquiry retains its source ID, starting words, and timestamped responses and attachments. Its current suggestion is saved for resuming. Existing eight-note explorations, including drafts, keep their original fields, links, and editor.

## 2026-11-26 · Reconcile the encounter and stabilization branches

Keep PR #2’s linked journal editor and Web Locks updates, PR #4’s source-linked inquiry timeline, and PR #5’s content registry, fail-closed validation and editorial pipeline. The encounter composer uses the existing pedagogical policy before selecting an authored prompt. It receives the original words and optional recorded responses. The selection is a suggestion and does not infer mastery. Keep eight-position notes and their editor available for existing explorations.

Parent depth uses one disclosure panel at a time. Expression replaces the current invitation only on request. “Just observe” with evidence saves and pauses the inquiry. The authored evening-sky explanation has explicit source attribution. Resource retrieval requires an approved, age-matched, safe and appropriately licensed item with provenance. The default pack remains draft, so shared enrichment shows an empty state until a reviewed pack is authorized.

## 2026-11-26 · Offer a contextual toolkit through the existing composer

The composer recognizes GIC-001 using direct references or a combination of fading light, evening context, and a time comparison. It uses the family's original words and observation details locally. English cue matching is a transparent heuristic for this pilot. Pathways reflect relevance and an adult's choice and readiness for this encounter. No learning-style labels or persistent preferences are stored.

A parent can choose a reviewed experiment or another suitable tool as the first action before recording any response. Projects stay optional and never replace the focal invitation. They appear on explicit request or after recorded responses on two dates. Journal records keep their existing shape and store a stable toolkit invitation ID and generic wording. A withdrawn or unavailable resource falls back to the current authored suggestion when reopened.

The existing signed-review workflow authorizes the toolkit using exact staging bytes and per-resource review evidence. A static build projects only verified candidate data using an independently configured reviewer fingerprint, candidate digest and current withdrawal list. The production default ships without an active toolkit.

## 2026-11-26 · Add Socratic facilitation inside the encounter

The optional Think together panel uses the current parent-mediated inquiry form and composer. A local selector chooses one authored move from a reported response, supported by contextual evidence, or returns an observation, explanation, or pause. Safety is checked before selection. A previously used or skipped move is suppressed. The pilot uses conservative English language cues and has no model, recording, or remote processing.

Exact child-owned questions are optional additions to v1 inquiry moments. They can guide a subsequent invitation and are kept separately from observations and reported replies. The original narrative, earlier questions, and links are retained. A parent can save or stop without transcribing anything. The prompt rubric applies to the app’s authored questions and is never a score for family text.

## 2026-11-26 · Bring Living Thinking Practices and resource feedback into the encounter

The eleven Living Thinking Practices have stable LTP IDs and original parent-facing labels. Legacy routine keys remain journal identifiers. Authored Socratic moves still run through the existing composer and retain direct explanation, safety, and pause precedence. The research attribution remains in the pedagogy record. Working labels and materials still need a human provenance and commercial-use review.

Guidance and vocabulary live in the signed editorial resource detail. The same verifier controls publication, including withdrawals. An older verified record with no guidance remains usable. The app keeps one optional toolkit panel available after each turn, including an ordinary pause. A safety hold closes it. Opening another resource does not require feedback.

Resource reports are optional v1 journal moments. The note is stored verbatim as a reported response. Its resource ID and optional status are separate metadata. Taps that name an activity state supply no evidence of understanding. A reported observation may inform the next invitation through the existing selector. Notes are staged per resource and survive a switch. A parent-selected activity has a private journal reference and never enters shared retrieval.

Voice stays outside this implementation. See [Voice capture feasibility](VOICE_CAPTURE_FEASIBILITY.md).

## 2026-11-26 · Reuse one toolkit across nested experiences

An experience discloses one parent panel at a time and keeps point-of-use safety visible. The existing composer still handles requested explanation, pause, reported observations and safety. The shell follows stable IDs from the signed catalogue. The release projection removes links to unapproved resources, and runtime retrieval also checks age, language, rights, safety and relevance. The Living Library is contextual to the current encounter. Its living-book shelf supplies an explicit editorial gap when there is no eligible book. Optional learning connections describe concepts or practices that can arise in an activity.

The current experience path, unsubmitted reports and unsubmitted wonders are session-local. A report belongs to one resource and must be deliberately submitted before it is included in the journal. Starting a linked inquiry atomically saves the parent encounter and the new question with the parent inquiry and resource IDs. Other drafts remain available when the parent returns. These links are optional additions to the existing v1 records. The app uses its existing optimistic journal revision check for saving and branching. Voice capture remains disabled.

## 2026-12-03 · Stabilize the frozen MVP on the audit branch

Merge the reviewed integration head into the audit branch and retain all four original audit documents. Correct existing contrast and accessible naming defects within frozen scope. Keep engineering verification, canonical screen acceptance, and pilot readiness distinct. Synthetic signatures and passing CI do not approve a family pilot or release. See the [MVP readiness report](MVP_READINESS_REPORT.md).

## 2026-12-07 · Keep science matrix staging separate from runtime

The editorial matrix preserves provenance and quarantine flags; inspection emits no runtime edges. This avoids publishing draft knowledge or bypassing signed packs. Canonical ID reconciliation and approval remain separate gates.

## 2026-12-09 · Verify the science transfer against the unified candidate

Retain the 33 imported files exactly as staged in PR #40. Add regression coverage for canonical identifiers, source-row accounting, and the draft boundary in the inquiry graph and retrieval pipeline. The existing decision to keep the matrix inspection-only still applies. See the [integration evidence](SCIENCE_MATRIX_INTEGRATION.md).

## 2026-12-09 · Project Atlas navigation separately from editorial content

Reuse the LLC-88 stable navigation IDs and staging crosswalks. Expose the approved labels as browsable pathways. Publication of a concept link requires an approved mapping and a matching verified offering. Resource disclosures stay independent; the parent chooses whether and when to open or use a resource. See the [founder exploration acceptance record](FOUNDER_EXPLORATION_ACCEPTANCE.md).

## 2026-12-09 · Integrate a loopback-only, authenticated Family workspace

Mount the existing learning app behind an explicit local server entry point. Verify provider identity before mapping it to the existing parent account and run the Family API and PostgreSQL RLS checks for each selected-child operation. Browser sessions use a bounded opaque cookie and keep the provider token server-side. Profile switches, consent revisions and confirmed data deletion invalidate old contexts. Use the existing Journal shape and Timeline projection over separate scoped records. Keep legacy bytes quarantined and use no private media or real resources for the synthetic Timeline. The static regression build retains its existing journal entry point. Provider, email recovery, storage and pilot rollout decisions remain open.

## 2026-12-09 · Keep editorial evidence outside publication inputs

Attach passage evidence, contextual suitability and clearance decisions to existing encounter, route, matrix and resource identifiers. Keep the review overlays documentation-only. Identifiers and factual support do not establish editorial approval, rights or signing. Retain unresolved rows in quarantine and treat cross-disciplinary relationships as optional encounter context.

## 2026-12-14 · Turn off new media capture in the browser journal

New photo and image uploads are no longer offered. This follows the October 2026 founder decision that Compass never captures photos of the child, and SRS-01: media capture stays off until a reviewed consent flow exists. Photos already saved still display and can be removed. Expression remains possible offline or as typed notes. Re-enabling capture requires a new decision, consent design and privacy review, not just flipping `MEDIA_CAPTURE_ENABLED`.

## 2026-12-14 · Living Thinking Practices registry gates facilitation at runtime

Each authored facilitation move now maps to one approved registry branch (`facilitationBranches`). Before a question is offered, the composer checks that branch through `eligiblePracticeBranches`, with explicit safety and willingness. This makes the framework active in the engine, per the founder invariant of 9 December 2026, rather than only preserved in tests. Branch IDs stay internal. They are never shown to parents, written to the journal, or used to describe a child. Parent-facing wording is unchanged, and no questions are generated.

## 2026-12-14 · Question collection pipeline and draft preview mode (engine/question-collection)

Implements the 10 December MVP interaction: a parent inquiry returns a grounded question collection. Concept matching moves from whole-sentence equality to bounded mention resolution with abstention and ambiguity reporting. Hazard screening distinguishes knowledge questions from dangerous actions. A founder-lab draft preview mode shows what staged draft knowledge would produce; the family-facing path stays reviewed-only. Everyday-word alias candidates are draft and need founder review row by row. Consequence: coverage now depends mainly on structured, approved knowledge outside mathematics and science, and on authored concept-specific questions.

## 2026-12-14 · Notion registries enter the repository as verbatim snapshots (LLC-90)

Authored Notion registries are imported through committed snapshots and a validating importer, not by retyping or by live API calls from CI. Each snapshot records its source page, edit time and stated row count; the importer fails on any mismatch and the unit tests check the staged file against the snapshots. Imported records stay draft and appear only in the founder-lab draft preview. Consequence: refreshing knowledge from Notion is a reviewable diff, and the snapshot history shows what changed.

## 2026-12-14 · Founder decisions after the engineering handover; question relevance

Recorded with the founder on 14 Dec: template-composed questions are approved alongside authored ones in the question collection, including the released mode; each merge is approved by the founder per PR; PRs #31–33 stay closed (their commits are in the candidate).

Question quality: authored questions that share no content word with the inquiry now follow the composed prompts and are labelled as a related idea, so an off-topic authored question never leads. Concepts can carry their own safety guidance for the parent. The handover's bee-hive example is a draft founder encounter record and a regression test.

## 2026-12-14 · Review-local IDs for music and movement records

Music and movement registry rows name a candidate parent and a branch, not an Atlas subkey. They are imported with review-local IDs (`music:CAND-MUS-005/scale`) marked `idStatus: review-local`, so nothing claims to be canonical. Everyday-word aliases are stored apart from a concept's own vocabulary. Consequence: when the Atlas assigns per-record IDs (R2.2-B7), records are re-keyed by snapshot refresh; the founder preview behaviour does not change.

## 2026-12-14 · Questions that prompt the child to think (engine/thinking-questions)

Founder direction, 14 Dec: the question collection must meet the pedagogy and the golden inquiry cases — questions that make the child think, not generic prompts about a matched noun.

- The engine reads the kind of thinking the inquiry asks for (why, how, compare, classify, what is inside, people and work, design, practical problem) and offers composed questions for that kind: the child's own idea first, then noticing, another possibility, a safe check, a connection.
- Removed: "What would you most like to find out about X?" (it replaced the child's own question) and every prompt built from an abstract concept label ("about adaptation").
- Authored question sets can mark a focus (`rain`, `hive`), a starting question, follow-ups for what the child might say, hands-on status and something to show first. The inquiry's own focus leads.
- Every collection has exactly one starting question, contingent follow-ups, a short answer for the parent and four lines on how to use it (one at a time, wait, give the answer when asked, stop when the child wants).
- Mechanism questions ("what might be happening that we cannot see?") are offered only with something to show first (R2.1).
- Composed prompts are scaffolding: a concept with four or more lead questions of its own gets none.
- "How does plastic reach the ocean?" is a topic, not an ocean activity.

Consequence: 17 draft question sets (bees updated; ants, flocks, penguins, dragonfly eggs, eggshell, plastic, why study animals, lightning, electricity, electron, winter dark, Sun, idli/dosa, musicians, sharing dosas, jobs, inventing to save water) are draft content for founder and independent review. Released mode is unchanged: no draft reaches families. Feelings ("Why do I feel jealous?") remain a gap by design.

## 2026-12-14 · Drafted questions for relationships, self-inquiry and practical life; person-struck safety

The founder chose to have Claude draft questions for her to review, since Notion holds no authored questions for D09, D10 or D12. The 38 drafts are marked as not founder-authored and show only their own questions, each with its domain safeguard. Separately, a message describing a person being struck now gets the safety response. Consequences: nothing here is released. Relationships and self-inquiry need independent safeguarding review, and the safety pattern is a deterministic screen, not a classifier.
## 2026-12-14 · Question sets attach to staged concepts (follow-up to #52)

A draft question set can name `attachTo`, a staged concept it belongs to. `attachQuestionSets` merges the set into that concept (its questions lead, then the concept's own Atlas prompts) instead of adding a rival concept that wins the match. First use: the jobs set attaches to history H2.2-E13 (Livelihood geography). Hands-on status is now read per question, so Atlas prompts merged into a set keep the word screen on hazard topics.

## 2026-12-14 · The engine hears the child's question (engine/understand-inquiry)

Founder direction: the engine must answer the way the pedagogy wants for any question, not only for authored ones ("Do plants sleep at night?" was answered with day-and-night questions). Founder gave Claude latitude to shape the pedagogy; it is written up in PEDAGOGY.md.

- `parseInquiry` finds the subject and the phenomenon. Concept matching weights the subject. A concept counts as on topic only when it reaches the phenomenon; otherwise it is shown as a related idea and its answer is withheld.
- Questions are built from the child's own subject and phenomenon, by form of question, in the golden-case pattern. Only clean questions are repeated: letters only, no names (capitalised words), no I/you, no listed insults.
- New status `open`: no checked knowledge, but thinking questions and an honest note. Ties between concepts are broken by curated sets, then by the phenomenon; an unbroken tie becomes `open` with the related ideas named.
- 48 more draft question sets (66 in all). Some attach to science concepts (germination, Moon phases, gravity, magnetism, breathing, digestion, water cycle, fossils) with focus tags, so they lead only for their own phenomenon; LLC-45 pilot questions keep the lead.
- Consequence: 40 held-out child questions (`scripts/unseen-inquiry-probe.mjs`): before, 18 got questions and none started from the child's question; now 40 do, 35 with a starting question on the child's own question. Released mode now returns `open` thinking questions (no facts) instead of a bare gap. Feelings remain a gap.

## 2026-12-14 · Family isolation is verified in CI at every layer

The server, database and browser isolation test had only run by hand. It now runs in its own workflow against an isolated stack (Postgres, GoTrue and the local family API) on every pull request. A new acceptance suite checks each case in the 5 Dec decision against the authorization policy and the family adapters. Consequence: a change that weakens isolation fails CI. The remaining pre-pilot gaps (hosted service, durable deletion, reviewed consent) are listed in `docs/FAMILY_ISOLATION_ACCEPTANCE.md`.

## 2026-12-14 · Think Together (engine/think-together)

Founder go-ahead after #56. `thinkTogether.ts` reads the parent's paraphrase of the child's reply (idea, observation, plan, changed mind, don't know, wants the answer, new question, stop, unsafe, yes/no, unclear) and returns one next move, never repeating one, at most seven questions. The answer is given at once when asked; a new question becomes a new wonder; unsafe replies go to safety. `thinkingTrace` shows the child's ideas, observations, new questions and how an idea changed, in the parent's words. Consequence: the founder lab runs whole conversations. The family-facing screen and journal saving are not built yet; text paraphrase only, no voice, per the October decision.

## 2026-12-14 · Preview hosted on GitHub Pages (founder approved)

The founder chose GitHub for hosting. `pages-preview.yml` publishes the browser-local parent app from the integration candidate on every push. GitHub Pages from a public repository is public to anyone with the address, so the site asks search engines not to index it. It holds no accounts, family server, AI or shared storage: journals stay in each visitor's browser. Consequence: the family server, consent and isolation stack are not part of this preview. A private, server-backed preview needs hosting that supports a server and access control, and a security review.

## 2026-12-15 · Founder: keep her design; remove the Claude-designed "Think about it together" panel

The founder reviewed the app and said the panel added on 15 Dec (#63) was not her design. Her design was made with ChatGPT and Codex under the Quiet Wonder charter and the UI/UX Master Specification, and it is the one in the code. #63 is reverted in full. The app returns to her Today, Wonder and inquiry screens exactly as before. Rule from now on: parent-facing UI follows the founder's charter and screen register (one focal module, Breathing Interface, C01–C11 shell). Engineering does not design screens. Any engine output reaches families only through her existing screens and with her direction. The question engine, Think Together logic and draft knowledge stay in the code, behind those screens and unchanged.

## 2026-12-15 · Apply the founder's Quiet Wonder look

The founder confirmed that the look she designed with ChatGPT is the "Quiet Wonder" look in her UI/UX Design Charter v0.1 (Notion). The app was still using the older look: DM Sans and Playfair fonts with rust and sage colours. This change only restyles; screens, wording and routes are unchanged.

- The charter's colours are now design tokens in `src/style.css`. The quiet workspace styles use the same tokens.
- Inter and Lora are now self-hosted through @fontsource, so they load offline and in the Claude preview. The Google Fonts import is removed.
- The primary action colour is #496650, the touch-target minimum is 48px, and focal modules are calm white with a soft lift.
- The four doorways each take one charter colour: Tender Leaf, Open Sky, Little Sunshine and Quiet Lavender.
- AGENTS.md now points to the charter instead of the earlier terracotta guidance.

Not yet done: a screen-by-screen check against the Screen Register (A01–K11) for layout differences beyond colour and type.

## 2026-12-15 · Founder's layout: Today focal module and Today/Explore/Journal navigation

The founder asked for the layout she designed. It is taken from her UI/UX Design Charter (Stages 4–6, Breathing Interface) and the Screen Register (B01, B02, B05, UX-00).

- **Today (B01).** One heading, one line of guidance, one primary action ("Share a moment") and one optional alternative ("Inspire me").
  - Choosing either action replaces the module in place instead of stacking a new one. Back restores the module and focus.
  - "Share a moment" (B02) offers "Something we noticed" or "A question we're carrying", which lead to the existing Observe and Wonder forms.
  - "Inspire me" (B05) shows one low-preparation invitation, "A little invitation for today", using the existing noticing engine.
  - The extra Today buttons, the "Our living wonders" link and the second static leaf activity are removed. "Return to a wonder" and the parent guide stay as quiet folds.
- **Navigation.** The menu is Today, Explore and Journal. The Library is renamed Journal and keeps its #library address (UX-00). Observe and Wonder are capture flows from Today; their routes and deep links are unchanged.
- The internal practice label "Living Observation Practices" no longer appears to parents.

Not done:
- **Compass**, the fourth space (learning landscape), has no screen yet, and nothing was invented for it.
- **Onboarding, child context and settings (A01–A08)** follow the account decision.
- **Doorway imagery** waits for reviewed images (LLC-87).

## 2026-12-15 · Founder's screens built to her own mockups

The founder shared her ChatGPT mockups and brand sheet. Built exactly to them:

- **Today (B01):** Learning with, Every day holds a wonder, Capture a wonder with Begin inquiry, Continue discovering, Explore the world (the four illustrated doorways) and Our intentions.
- **Capture a wonder (B02).**
- **A little closer to the wonder (B03):** how it began, the child's own thoughts. Both are optional and kept with the question's context.
- **Inquiry (C01):** wonder card, Guide me with the engine's questions, the exploration toolkit with every category independent, A new wonder?, Remember this moment.
- **For you (C03):** essential understanding, subtopics, misconception pairs, beyond, references.
- **Read & Discover (E01):** reading groups and a reading shelf.
- **Discover through a visual:** life-cycle stages, look closely, see the connections.
- **Navigation:** Today, Explore, Journal, Library, Inner Compass.
- **Brand:** her logo; Olive #626F46, Dusty Lavender #A89BB8, Warm Ivory #FAF7EF, Deep Plum #6A4E7F; SF Pro / Inter.

Images:

- The mockups' third-party pictures (Etsy, National Geographic) are not used.
- Original watercolour illustrations are painted in code (`scripts/illustrations/paint.py`).
- The doorway pictures are cropped from the founder's own images.

Content:

- Families see reviewed knowledge only. Each toolkit category with nothing reviewed says so.
- Deeper content (`src/inquiry-content.ts`) is draft and appears only in the founder preview, labelled. The dragonfly record transcribes her prototype; texts Claude wrote are marked for her review.

What changed for existing features:

- The earlier toolkit and Think Together stay reachable through "Open the full toolkit" on the inquiry, and the browser regressions use that path.
- The noticing invitation (MomentToNotice and its private inner offer) is no longer on Today, because her Today mockup has no place for it. The component is kept.

Open:

- Library and Inner Compass screens.
- Child names in the pill (no names stored yet).
- Voice and photo (privacy review).
- Reviewed content for the toolkit categories.

## 2026-12-15 · Wonder packs as files, with a checker

Following the founder's "Every Wonder: Experience Requirements" doc, the content behind the inquiry screens is now a wonder pack per topic (schema `llc.wonder-pack/1`).

- Reviewed packs live in `content/packs/` and ship in every build.
- Draft packs live in `content/staging/packs/` and load only in the founder preview build. Family builds are checked to contain none of their text.
- A pack is matched by its `matchTerms` against the child's words. Reviewed packs win over drafts.
- `scripts/wonder-pack-check.mjs` enforces the required parts and counts from the requirements doc:
  - questions, subtopics and misconception pairs
  - references, reading, Inner Compass and Learning connections
  - https links only, from no uncleared hosts, and illustrations present
  - for reviewed packs, a named reviewer and review date
- `npm test` runs the checker.
- The dragonfly pack is the first file: draft, reviewer not yet named.

## 2026-12-15 · Wonder packs merged with the Notion knowledge system

The founder asked that wonder packs build on the detailed Notion knowledge system (Master Knowledge Atlas registries and matrices) rather than sit beside it.

**Concept base.** `scripts/build-concept-base.mjs` assembles one record per canonical concept from the Notion imports already in `content/staging`:

- science teaching records and supports edges
- maths concepts, their 6–9 offerings and edges
- the history, language, making, society and relationships/inner/practical-life registries
- the twelve-domain inquiry registry
- science vocabulary and parent vocabulary
- everyday aliases and the founder encounter sets

The output, `content/generated/concept-base.json`, has 1,071 concepts and is draft. It loads in the founder preview build only.

**Packs as offering views.** Every wonder pack must name its canonical `conceptId` (Moon: science:SCI-ES-014; dragonflies: science:SCI-EC-001), and the pack checker refuses unknown IDs. A pack is the 6–9 offering view of that concept, adding only what the registries do not hold: the Inner Compass, reading, projects, illustrations and Discover.

**Screens.** The inquiry screens fill from the concept base wherever no pack exists:

- questions, words and the encounter with its guidance and representation
- misconception paired with understanding
- relationships: builds on, leads towards, connects with
- "From the Knowledge Atlas" in For you: understanding, the 6–9 offering, and observable evidence shown as something to notice, never a test

**Still open:**

- Topic, claim and curriculum layers of the editorial record contract
- Exposure records (introduced, explored, revisited) per child for the Compass breadth view
- Navigation-node links to the doorways
- Independent review of the registry text itself

## 2026-12-15 · Explore headings connected to the Knowledge Atlas

The founder found that headings inside Explore (the 12 knowledge domains and the other three doorways) stopped at subheadings and were not connected to the knowledge. `scripts/build-explore-atlas.mjs` now links each Explore heading to Knowledge Atlas concepts and writes `content/generated/explore-atlas.json`. In the founder preview, each heading lists its concepts as inner topics: understanding, questions and something to try. Any topic opens as a wonder in the inquiry screens, and the screens use the chosen concept rather than the engine's guess.

How the links are made:

- **Knowledge Domains:** subheadings use registry strand and label (for example Astronomy → SCI-ES day and night … cosmology).
- **Other doorways:** branches use the Notion LLC-88 source-ID navigation crosswalk. Leaves match by label within the branch, then across the Atlas.

All 549 links are candidates. They appear only in the founder preview and stay hidden from families until reviewed. Biotechnology, Modern physics, Indian history and similar headings have no concepts yet and say nothing.

## 2026-12-15 · Google sign-in for parents, many children per family

The founder asked for Google sign-in, with each parent login holding several children. Google is one of the approved account methods, and the family model already lets a parent add, select, export and delete several children.

What changed on the local authenticated path:

- **Sign-in flow:** "Continue with Google" starts an authorization-code flow with PKCE through the auth provider. The verifier and state are kept server-side, tied to this browser by a short-lived Lax cookie and usable once.
- **First sign-in:** the database function `llc.register_google_parent` creates the parent's account and family, but only for a provider user with a verified Google identity. Later sign-ins reuse the same binding. Children are added inside that family.
- **Off by default:** Google sign-in stays off until `LLC_GOOGLE_CLIENT_ID` and `LLC_GOOGLE_CLIENT_SECRET` are given to `scripts/start-local-family.sh`.

Still open before real families use it:

- The founder creates the Google Cloud OAuth client.
- Hosting and India data residency are decided.
- Privacy wording, consent review and a security review are done.
- Linking an existing email account to Google is designed.

## 2026-12-16 · Three layers for answering any wonder

The founder asked how the app can answer any question a child brings, since hand-written packs cannot keep up. She chose three layers and allowed AI to write questions and things to try, the parent explanation, the Inner Compass and reading suggestions.

1. **Reviewed wonder packs** cover the most-asked wonders and give the fullest experience.
2. **Pages built from the Knowledge Atlas** serve any wonder the engine matches to one of 1,071 concepts. They are instant and use the registry text.
3. **Pages composed on the spot by Claude** (`src/live-wonder.ts`) serve everything else and fill the sections the Atlas lacks.
   - Claude reads only the matched Atlas record and the pedagogy rules.
   - It writes for the parent: questions before answers, no tests, and gentle, optional Inner Compass invitations.
   - It declines body, health and other topics that need a qualified adult.
   - It never runs for a safety topic or while the parent still has to choose what the wonder is about.
   - Every page is labelled "composed just now by Claude from the Knowledge Atlas, not reviewed".

Reading on a composed page comes from two places:

- **The founder's Notion book repository.** `scripts/build-book-repository.mjs` turns the "Book & Reading Repository — Ages 6–9 Discovery Candidates" into `content/generated/book-repository.json`: 725 records, of which 214 are linked to Atlas maths concepts by the founder's maths tables. Claude may choose only titles from that list.
- **The web, on request.** Claude searches, and only items whose link is a page it actually found are shown.

For now this runs only in the founder preview, through the preview's Claude capability, on the founder's own Claude account. Composed pages are kept on the device (the last 50) for review and promotion to packs.

Still to decide before families use it:

- The hosted AI service.
- Parent consent for sending the child's words.
- Cost.
- A review queue screen.

## 2026-12-16 · Problem- and project-based learning on every wonder

The founder's Notion page "Knowledge Atlas — Problem-Based & Project-Based Learning Extension v0.1" asks every Atlas topic to support problem-based and project-based learning. Referenced resources come first, and content is generated on the spot only when none is suitable.

- **Registries:** problems and projects live in `content/staging/registries/` and map to canonical Atlas IDs; one problem or project can map to many concepts. They are seeded with the founder's two examples:
  - Monsoons: the problem "Water for the whole year" and the project "Our local weather researcher".
  - Dragonflies: the problem "Where did the dragonflies go?" and the projects "A pond is more than water" and "Nature's flying machines".
  - Tests check that every concept ID exists in the Atlas.
- **Inquiry screen:** a "Problems & projects" toolkit row shows the registry entries for the wonder's concept. When none exists, a problem composed by Claude appears instead, labelled as not reviewed.
- **Release:** as the page requires under SRS-02, all of this stays in the founder preview; families see honest gaps until a release policy is decided.
- **Next:** the registries start with ages 6–9 and should be populated domain by domain from the candidate sources the page names (NRICH, TeachEngineering, Science Buddies, GLOBE, NCERT, Design for Change and others) after checking each source and its reuse rights.

## 2026-12-16 · Rights check for the problem- and project-based learning sources

The founder asked for each candidate source in the PBL extension page to be checked for reuse rights. The results are recorded in `content/staging/registries/sources.json`, from each organisation's published terms; this is not legal advice.

| Status | Sources |
|---|---|
| Usable | NASA STEM, which is a US government work: credit NASA, skip items marked as third-party copyright, never imply endorsement. |
| Usable if LLC stays non-commercial | GLOBE |
| Link only | TeachEngineering (adapting needs permission), Science Buddies, NRICH (bars copying elsewhere and use for AI), EiE |
| Background reference only | PBLWorks (subscriber-only use, no adapting or AI) |
| Permission needed even to link | NCERT |
| Ask first | Design for Change (no licence found) |

Consequences:

- Registry entries draw from these sources as **links with LLC's own wording**, never copied text.
- The on-the-spot composer is never given their content.
- If LLC becomes a paid product, the non-commercial terms (GLOBE, TeachEngineering, Science Buddies, NRICH) need written permission.

## 2026-12-16 · Resources to explore: linked, never copied

The founder agreed that common activity ideas (a bottle rain gauge, testing what floats) need no citation. Sources that allow linking can appear as a list of resources: a short description in LLC's own words and a link that opens the source's own page in a new tab, with nothing copied.

- **The list:** `content/staging/registries/resources.json`, with 8 checked pages from NASA, GLOBE, TeachEngineering, Science Buddies and NRICH, each mapped to Atlas concepts.
- **The rights check:** `sources.json` now records each source's sites and whether linking is allowed.
- **The test:** every resource must be https, belong to its source's own site and come from a source that allows linking. NCERT is held back until it gives written permission.
- **On screen:** the list appears under "Problems & projects" with the note "Hosted outside Living Learning Compass; please preview before sharing". Founder preview only, like the rest of the problem- and project-based learning work.

## 2026-12-16 · Original problems and projects for the pilot wonders

Claude drafted 18 everyday problems and 6 projects for ages 6–9 in LLC's own words, mapped to the Atlas concepts of the LLC-45 pilot encounters. They cover maths, science, kolam, the paper bridge, rhythm and story prediction, and are labelled as drafted by Claude for founder review.

No problems were written for the four relationship and self-inquiry encounters (listening, repair, sensory noticing, private reflection). The Atlas D09/D12 safeguards keep those to their own authored invitations.

## 2026-12-16 · Maths and science books from the Notion repository on every wonder

The founder's Notion book repository now maps science concepts to books (SCI-EC to SCI-SI, alongside the earlier maths tables). The importer:

- reads both kinds of table, splits cells that hold several books, and lets one book serve several concepts;
- leaves out titles the founder marked as unresolved.

Result: 753 records, linked to 295 maths and 120 science concepts.

Read & Discover now shows "From our reading repository" for any wonder whose concept has books there, with any activity the repository pairs with each book. Books already on the page are not repeated. They remain discovery candidates (edition and fit not yet checked) and stay in the founder preview.

## 2026-12-16 — Pictures and music from the reading repository (draft)

- `content/staging/registries/art-music.json` holds 36 visual-art, music and sound candidates taken from the founder's Notion Book & Reading Repository (science audits, research tranches, aesthetic and sensory crosswalk).
- Works and notes are as the founder recorded them. The concept each work is attached to was drafted by Claude from the section it sits in, because the repository marks concept-level mapping as pending.
- Shown only in founder preview, in the Art & Music row, labelled as discovery candidates. Links only to museum pages the repository names; no images copied. Rights, exact recordings and release approval stay pending.
- Maths: draft names for N18, N58 and N41 and new everyday aliases (including M27 duration) widen question matching. "Groups of" and tally questions still do not match.
- Follow-up: "groups of" / "rows of" now count as equal groups only when a number follows ("3 groups of 4"); "birds fly in groups" does not. Draft aliases "keep a tally", "tally marks", "equal groups" added. Tested in tests/math-matching.test.mjs.

## 2026-12-16 — Maths question sets for the pilot maths concepts (draft)

- `content/staging/math-question-sets.json`: Claude-drafted questions, a short parent explanation, a common idea to watch for, vocabulary and a thing to try for place value, fractions, equal groups, length, duration, tally, doubling and halving, and cost and change. Built on the founder's LLC-45 pilot invitations, which still lead where they exist.
- Attached to the existing maths concepts (no new IDs), so maths questions no longer fall back to the generic science-style prompts. Founder preview only; founder review pending.
- Follow-up: the founder's tally invitation ("What kinds of leaves…") keeps its wording and leads for leaf questions; for other tallies (birds, cars) it follows the general tally questions (`questionFocus` in llc45-pilot-encounter-terms.json).

## 2026-12-16 — History and geography books, pictures and sounds

- The book importer now reads the founder's Batch 31 (D05 history, geography and culture) rows by their exact Atlas label, the language batches by CAND-LAN ID, and the geography crosswalk by the topics given for each book (topic-to-concept match drafted by Claude, marked `geoTopicMatch`). 29 history/geography and 18 language concepts now show books.
- Eight history and geography pictures and sounds added to the Art & Music list (historical maps, Hokusai's Fuji views, The Oxbow, Sangam tinai, Bhimbetka, Indus seals, oral histories).
- Still empty: history labels the repository has not yet reached (it notes 26 of 96 D05 labels inspected).

## Founder backlog (not started)

- **Child's exploration timeline** (founder, 16 Dec): a timeline of what each child has explored. To design with the founder before building; the existing `living-timeline.ts` places historical events, not the child's own wonders.
- **Thumbnails for books, music and pictures** (founder, 16 Dec): rights decision pending; see the reply of 16 Dec.

## 2026-12-16 — Book covers from Open Library, artwork images from The Met

- Founder approved showing book covers through Open Library with credit. Open Library's covers guidelines ask sites to point image src at covers.openlibrary.org and appreciate a link back; the cover is looked up by title and author (Open Library search), shown by cover ID (not rate-limited), and shown only when the found title matches and an author surname matches. Each cover links to its Open Library page and is labelled "Open Library".
- Artworks with a Met collection link show The Met's own image only when The Met's API marks the object public domain (Open Access, CC0), labelled "The Met · public domain".
- Nothing is copied into the app; results are cached in the parent's browser. Lookups send only a title and author or a Met object number. Founder preview only for now: before families see this, it needs the parent consent and control AGENTS.md asks of any external service.
- The Claude-hosted preview blocks pictures and requests to other sites, so covers do not appear there; they appear where the app is hosted normally. Verified with Open Library and Met answers stubbed in the browser test.
- Music: no thumbnails (album art is copyrighted).

## 2026-12-16 — Save books, music and pictures for later, in Library

- Founder request: a button beside books, music and pictures to keep them for later. Every book (wonder reading list and repository books) and every Art & Music item now has a bookmark; saved items appear under the Library tab, grouped as Books, Music and sound, and Pictures, each with the wonder it came from and a link where there is one, and a remove button.
- Browser-local only (`src/saved-later.ts`, key `llc.savedLater`), like the rest of the prototype. The earlier title-only reading shelf (`llc.readingShelf`) is carried over as saved books, so nothing already kept is lost.
- The Library tab shows this as a plain first list in the existing card styles; the Living Library's full design is still to be done with the founder.
- Library layout, founder direction 16 Dec: the page holds saved items only (E08), as shelves by type (Books, Music and sound, Pictures). Each shelf is a sideways row of covers with arrow buttons and keyboard arrows; books show their Open Library cover where one is found, otherwise a plain card with the title; music and pictures use soft coloured cards (Met image for public-domain pictures). Each item keeps its wonder, an Open link where there is one, and remove. Browsing everything by type, things to try and search were not chosen for now.
- Library search, founder 16 Dec: once a shelf holds more than six items it gets its own search box, matching title, maker or the wonder it came from; the count shows "2 of 7" while filtering, and an empty result says so.

## 2026-12-16 — Knowledge coverage audit, domain-shaped questions, video and audio

Founder request: check that every knowledge domain and subtopic links to the knowledge, that connections, vocabulary and the inquiry engine work in every domain with appropriate questions, and populate video and audio. Report: docs/KNOWLEDGE_COVERAGE.md (scripts/knowledge-audit.mjs).

- Explore: every leaf heading in all four doorways now links to Atlas concepts (737 leaves). 14 Knowledge Domains subtopics with no dedicated Atlas concept (Biotechnology, Modern physics, Human origins, Indian history, Computing, Coding, Robotics, AI, Sleep, Hygiene, Health literacy, First aid, Gardening, Sustainability) and 235 headings in the other doorways link to the nearest related concepts, chosen by Claude and labelled as such in their basis. Dedicated concepts for those remain Atlas gaps.
- Questions: concepts with no questions of their own used the science fallbacks ("What might be happening that we cannot see?") even for maths, art or history. The engine now uses domain-shaped fallbacks for maths, the arts, history, society and language, and a page opened from Explore on a concept with no questions (most maths) shows those starters instead of an empty list.
- Wiring: language question candidates, history and making vocabulary, making golden inquiries, and the cross-domain links in the LLC-88 knowledge matrix and LLC-45 pilot edges now reach the concept pages. Learning connections also show concepts that share a Knowledge Domains heading ("Explored alongside").
- Everyday phrases (draft aliases) added so ordinary questions reach every domain: colour mixing, drawing faces, far away in pictures, clay pots, weaving, keeping the beat, happy or sad music, dancers' balance, acting, hot and cold places, laws, robots, and feelings (to the founder's own emotional-awareness invitations, which have no composed prompts). tests/domain-inquiry.test.mjs checks 31 such questions.
- Video and audio: 49 items (43 videos, 6 listening) from the founder's LR-05 video crosswalk and the repository's sound, music, ocean, animal and deep-time sections, in content/staging/registries/watch-listen.json, shown in Watch & Listen as links to the makers' own pages (nothing embedded, no autoplay), with save to a new Videos shelf in Library. Concept matches drafted by Claude; not watched; preview, India access and rights pending. StoryBots (Netflix subscription) and Hindi-only items left out.
- Still open (needs founder content): vocabulary for maths, language, society, relationships, self-inquiry and practical life; own questions for maths and society; teaching notes for the arts and relationships domains.

## 2026-12-17 — Drafted maths names, key words and questions (founder review)

- content/staging/math-concept-drafts.json: for each of the 305 maths concepts marked essential (E) for ages 6–9 in math-v1, Claude drafted three key words and three questions written to the founder's 6–9 target for that concept (e.g. N05 Subitizing, target "explain structured ten-frame quantity": "How many dots can you see without counting one by one?"). 25 concepts whose registry label is a material ("fraction strips", "idli trays") get a clear name (Fractions, Bundling tens); the material label is kept as `material`.
- Shown in founder preview on Explore pages (questions, Words) and used by the engine for names. Draft status; founder review pending. Maths now has its own questions and words on 305 of 394 concepts (the other 89 are not essential at 6–9).
- tests/math-concept-drafts.test.mjs checks every essential concept is covered, with single questions and at least three key words.
## 2026-12-16 — Family games and "Inspire me"

- Founder request: spoken family games like those in posts she shared (@jenn.overstreet), games that tell facts from judgments, and more. Placement chosen by the founder: a collection families can browse; a wonder page shows a game only when it is pertinent (for example language wonders); otherwise "Inspire me" offers a game.
- 27 games in `content/staging/registries/games.json` (draft, founder preview only). Seven adapt ideas from the posts in our own words, with credit; fact or judgment is the founder's idea; the rest were drafted by Claude. No points, winners, timers or recording. Not yet tried with children.
- `#games` lists them by kind; `#games/inspire` offers one at random, with "Another game". Today has an "Inspire me" card in the existing Our intentions card style, placed above it. Existing page, row and button styles only.
- A wonder shows at most two games, inside Expression Studio, and only where the game is mapped to that wonder's concept (mapping by Claude). The moon, dragonfly, seed and leaf wonders show none.
- Open: story questions ("What makes a good story?") and "Why do we have different languages?" do not yet reach a concept that has a game, so they show none. Founder review of the games and the card's place on Today is pending.
- Presentation and prompts, founder request 16 Dec (evening): games sit on shelves by kind, in the palette's colours. Each game opens as a pile of cards to draw from: 289 drafted cards across 26 games ("Draw the sounds" needs none), drawn without repeats and reshuffled when the pile ends. Some cards behave like the game: the guesser's card stays hidden until shown, four tiles for the odd one out, words to tap and stress, turns for Luckily, unluckily, and notes that open after talking.
- "Write fresh cards" asks the page's Claude for about eight more, only on the parent's tap and only where Claude is available. It sends the game's rules and cards already used, nothing about the child. Fresh cards are checked for shape and repeats, labelled not reviewed, and kept on this device (`llc.gameCards`, latest 40 per game).
- The card layout is Claude's, made on the founder's request for an interesting presentation; her review is pending.

## 2026-12-17 — Language, story and truth questions find their topic and a game

- Everyday phrases added (draft, founder review) so questions such as "What makes a good story?", "What is this called in Hindi?", "Is that true?", "Why do people disagree?" and "Why are jokes funny?" reach an existing Atlas concept instead of nothing.
- Short common words ("true", "fact", "talk") pulled nature questions away from their own topic, so an everyday phrase written as a question ("is that true?") now matches only when it is the whole question. "Is it true that dinosaurs had feathers?" stays with dinosaurs. Tests cover both directions.
- "Why do we have different languages?" keeps its Cultural diversity page; the two language games are mapped to it. "Say it back first" is mapped to the listening encounter.
- "Mean" is now read in three senses: unkind ("Why is he so mean?" opens Boundaries: what to say, asking for space), the average ("the mean"), and "what does it mean" (no longer sent to maths). Choosing Boundaries for unkindness is Claude's, pending founder review; no game is offered there, because games that soften "mean" could dismiss a child who is hurt.
- The round Earth and not falling off reach Gravity; the spinning Earth reaches Day and night; bats reach Adaptation, or Classification for "Are bats birds?".
- "Is it true that bats are blind?" is now asked back as "are bats blind?" instead of repeating "it true".

## 2026-12-17 — Drafted key words and society questions (founder review)

- content/staging/domain-concept-drafts.json: Claude drafted three key words for every language (45), society (29) and practical-life (13) concept, and three questions for each society concept, written to the registry's knowledge note. Founder preview only; review pending.
- Relationships and self-inquiry stay with the founder's own authored wording (safeguarded domains): no drafted words or questions there. The test fails if a draft is added to them.
- With this, every domain except relationships and self-inquiry has key words on every concept; only maths topics not marked essential for 6–9 lack them.

## 2026-12-17 — A wonder page about bats

- `content/staging/packs/bats-night.json` (draft, founder review): bat questions now open a full page instead of the thin Adaptation topic. It keeps two answers side by side: most small bats use echoes, while India's flying foxes use sight and smell.
- A safety note sits with the opening questions, from WHO guidance on rabies and Nipah: never touch a bat, throw away bitten fruit, wash a bite or scratch for 15 minutes and see a doctor.
- Four original pictures painted in code (`paint.py bats`). The two books listed have not been read by Claude.

## 2026-12-17 — A wonder page about the round Earth

- `content/staging/packs/round-earth.json` (draft, founder review): questions about the Earth's shape and about falling off now open their own page instead of Gravity's ball-dropping questions. It is built around clues a family can check, not "because scientists say so".
- Aryabhata's comparison of the Earth to a kadamba flower (499 CE) carries the idea that living things are all around the Earth.
- Four original pictures (`paint.py earth`). The boat picture says that its curve is exaggerated.

## 2026-12-17 — Family maths games, and the founder's Notion scenarios and books (drafts, founder review)

- 15 maths games (GAME-028 to 042, 186 cards) on four new shelves: Playing with numbers, Shapes and space, Patterns and proof, Everyday maths. Same rules as the other games: spoken, nothing scored or timed. Games and cards drafted by Claude. One new kind of card shows groups of dots; a test checks that the total written on each card is right.
- 137 problems and 137 paired projects (PBL-P-1001 and PBL-J-1001 onwards) from the founder's Notion pages: detailed batches 01–05 and 12 (90), then Sociology (15), Civics (16) and Geography (16). Situations are reworded for a six- to nine-year-old to hear; the questions and things to try were partly drafted by Claude, most of all on the last three pages, which give only short seeds.
- Cautions from Notion are kept in a new `safety` field and shown on the card. "Another problem" steps through the problems for a concept instead of only ever showing the first.
- Where a Notion problem depends on live local facts (a real election, a named river dispute), the story is made up and nobody real is named.
- 66 books named on the domain pages were missing from the book repository: `domain-books.json`. Authors, one-line descriptions and concept links come from Claude's general knowledge and are unchecked. No web links were added from Notion, because their rights have not been checked.
- Everyday phrases added so that questions such as "What is an even number?", "What is a pattern?", "What is a family?" and "What happens to dead leaves?", which reached nothing, now open the concept that holds a game or a problem.
- Not yet brought in: the other 13 domain pages and batches 06–11. The family's private learning library in Notion is deliberately left out, since this repository is public.
