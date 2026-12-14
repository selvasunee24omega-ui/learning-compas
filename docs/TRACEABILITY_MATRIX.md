# MVP traceability matrix

As of 14 December 2026, at `integration/unified-mvp-candidate` d925542 (after PR #41). Requirement families follow the feature-to-screen table in the Notion [UI/UX Master Specification](https://app.notion.com/p/42bff1fabf1881b188bac4d7d6403dd9). Test counts are `test(` cases in each file at this commit, not a certification. Browser suites run in CI (`verify.yml`) and are not counted here.

**Status key.** *Implemented*: code and automated tests exist, founder acceptance pending. *Partial*: some screens or behaviours exist. *Staged*: draft content only, fail-closed at runtime. *Proposed*: decision recorded, no code. *Released*: approved for families. **Nothing is Released.**

| Requirement family | Founder decision (Notion) | Jira | Code | Tests | Status | Blocker |
| --- | --- | --- | --- | --- | --- | --- |
| Parent-only 6–9 pilot, no child login | [Charter](https://app.notion.com/p/421ff1fabf1881e784efd85fe58bfa2e); [Inventory](https://app.notion.com/p/41aff1fabf1881fb8e3ef28900ccbc27) | LLC-46 | App-wide; `inquiry.ts` age band | `inquiry`, `encounter` | Implemented | Founder trial |
| Inquiry → grounded question collection (MVP core, 10 Dec) | `docs/FOUNDER_INQUIRY_INTERACTION_SCOPE.md` | LLC-5, LLC-63 | `question-led/questionCollection.ts`, `conceptMention.ts`, `founderInquiry.ts` | `question-collection` (8), `facilitation-registry` (3) | Implemented | 0 approved concepts beyond the synthetic fixture; template prompts are generic |
| Internal Living Thinking Practices, never shown as labels | Charter, 9 Dec invariant | LLC-62, LLC-36 | `thinking-practice-registry.ts`, `facilitation.ts`, `thinking-practices.ts` | `thinking-practice-registry` (6), `living-thinking` (3) | Implemented | LTP-08, LTP-10 and LTP-11 translation is thin |
| Safety overrides; action-aware hazards; sensitive disclosures kept out of the journal | Charter 11O-B; [SRS-01](https://app.notion.com/p/42bff1fabf1881c080fad7082d761842) | LLC-17, LLC-25 | `inquiry.ts` (`hazardAction`, `bodySafetyInquiry`) | `question-collection`, `inquiry` | Implemented (heuristic) | Independent safeguarding review; English only |
| Dignified reproductive inquiry | MVP-DRI-01 | LLC-61 | `inquiry.ts` (`reproductiveInquiry`), `encounter.ts` | `encounter` | Partial | Verification and reviewed content |
| Encounter-led adaptive inquiry, Socratic and Think Together | Charter 26 Nov | LLC-70 | `encounter.ts`, `facilitation.ts`, `question-led/adaptiveDecision.ts` | `socratic` (5), `encounter` (5) | Implemented | Follow-up is future scope since 10 Dec |
| Parent-directed contextual toolkit (books, art, music, experiments, field) | Correction of 7 Dec | LLC-71, LLC-15, LLC-87 | `toolkit-release.ts`, `question-led/contextualLibrary.ts`, `experience-shell.tsx` | `toolkit` (8), `contextual-library` (3), `response-resources` (4) | Implemented, fixture-only | No approved catalogue; rights |
| Remember, follow a new wonder, branches | Charter | LLC-72, LLC-12 | `journal.ts`, `main.tsx` | `related-wonders` (4), `legacy-wonders-parity` (2) | Implemented | Founder trial |
| Open Exploration Atlas and four doorways | Charter 26 Nov; LLC-88 spec | LLC-88, LLC-73 | `parent-navigation.ts`, `question-led/browseRegistry.ts`, `parentBrowse.ts`, `ParentExplore.tsx` | `parent-browse` (5) | Implemented, content-gated | 0 of 123 candidate links approved |
| Learning landscape: foundations, breadth, depth | Confidence through breadth, 26 Nov | LLC-80, LLC-13 | `question-led/conceptualDepth.ts` (contextual only) | none for the landscape | Proposed | Not built |
| Problem-based learning and practice to mastery | 2 Dec | LLC-75 | Contextual problem invitations only | none dedicated | Partial | Practice planning not built |
| Printable English practice and answer guide | 2 Dec (conditional) | LLC-76 | none | none | Proposed | Delivery decision |
| Expression Studio | F3, 29 Nov | LLC-77, LLC-14 | `expression.ts`, `expression-release.ts`, `question-led/contextualExpression.ts` | `expression` (6), `contextual-expression` (3) | Partial | Dedicated views; portfolio deferred |
| Living journal: edit, export, erase | Charter; SRS-01 | LLC-78 | `journal.ts`, `main.tsx` | `journal-conflicts`, `journal-contract`, browser `journal-review` | Implemented | Single-record delete, full search |
| Family-first isolation (3+ children) | **Mandatory**, 5 Dec | LLC-11, LLC-67 | `family-*.ts`, `server/`, `database/` | `family-authorization` (4), `family-profile` (2), `family-workspace`, `family-data-rights`, `family-migration` | Implemented, local only | Hosting, India residency, security review |
| Parent sign-in | 5 Dec | LLC-86 | `local-provider-identity.ts`, `family-identity-adapter.ts` | `local-provider-identity`, `family-api` | Implemented, local only | Production email, Google OIDC |
| Living Timeline of actual encounters | **Mandatory**, 5 Dec | LLC-65, LLC-79 | `living-timeline*.ts(x)`, `family-timeline.ts` | `living-timeline` (2), `living-timeline-actions` (3) | Implemented | Signed event content; 2 branches to reconcile |
| Inner Compass, contextual and private | Charter | LLC-81 | `noticing.ts`, `joy.ts` (private inner offer) | `noticing` (8), `joy` (9) | Partial | Communication guidance acceptance |
| Consent and withdrawal | SRS-01 | LLC-67, LLC-17 | `family-data-rights.ts` (per-child withdrawal) | `family-data-rights` | Partial | Gate G3: consent workflow |
| Media capture off (no photos of the child) | Oct 2026 decision; SRS-01 | LLC-17 | `main.tsx` (`MEDIA_CAPTURE_ENABLED = false`), `family-media.ts` (contract) | browser `journal-review`, `adaptive-inquiry` | Implemented | Re-enabling needs consent design |
| Editorial governance and signed release | Acceptance register gates | LLC-8, LLC-45 | `release-adapter.ts`, `resource-editorial.ts`, `resource-asset-policy.ts`, `scripts/editorial-release.mjs` | `release-adapter` (3), `resource-editorial` (2), `resource-asset-policy` (2) | Implemented | No reviewer provisioned; 0 approved records |
| 24 pilot encounters | Acceptance register | LLC-45 | `content/staging/llc45-*` | `llc45-review` (6) | Staged | All 24 blocked: editorial, rights, signing |
| Knowledge base: maths, science | Atlas; foundations maps | LLC-7, LLC-9 | `content/staging/math-v1.json`, `science-*` | `science-matrix-review`, `science-integration` | Staged | 0 approved; 0 runtime edges |
| Knowledge base: Notion registries (arts first) | R2.1 and R2.2 | LLC-90 | `scripts/import-notion-registry.mjs`, `draftKnowledge.ts` | `notion-registry-import` (PR #42) | Staged (59 of about 372) | B7 defects; founder review |
| Everyday-word alias candidates | none yet | LLC-91 | `content/staging/everyday-alias-candidates.json` | `question-collection` | Staged | Founder review row by row |
| Settings, help, product feedback | UX spec K01, K04, K05 | LLC-82 | none | none | Proposed | Not built |
| Accessibility (48 px targets, screen reader, zoom) | UX spec K02 | LLC-82, LLC-85 | `style.css`, semantic controls | browser axe checks | Partial | Manual TalkBack, zoom and contrast checks |

## Release gates (Acceptance Master Register)

| Gate | State | What closes it |
| --- | --- | --- |
| G1 Scope and UX | Open | Approved requirement-to-screen reconciliation; conditional decisions recorded |
| G2 Editorial | Blocked | 24 stable IDs, independent subject, pedagogy, culture, rights and safety review; signing |
| G3 Privacy | Blocked | Consent and withdrawal, shared-device controls, deletion and export lifecycle |
| G4 Runtime | Open | Per-encounter tests; manual screen reader, zoom, touch, reduced motion; safeguarding |
| G5 Pilot | Blocked | G1–G4 accepted; parent onboarding and consent; withdrawal path |

## Discrepancies to resolve, not silently fixed

- **GIC names.** The founder handover names GIC-002 "Egg Quiet", GIC-003 "Olive Ridley" and GIC-005 "Migratory Birds"; the repository content uses egg structure, ocean plastic and flocks. Confirm which is canonical.
- **SRS-01 versus 5 Dec.** SRS-01 (3 Dec) says local-first with no cloud account commitment; the 5 Dec decision makes family isolation mandatory and the code builds a sign-in stack. Treat 5 Dec as superseding unless the founder says otherwise.
- **Scope wording.** Older repository docs say ages 3–9; the frozen MVP is 6–9.
