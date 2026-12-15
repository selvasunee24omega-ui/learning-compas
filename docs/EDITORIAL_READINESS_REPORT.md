# Knowledge and editorial readiness

**9 December 2026 · PR #39 baseline `53206ab14a9425f6ee363ffc63a91ddcc559e1ff` · independent review queue**

The pilot now has a case-by-case and claim-by-claim review packet. The Atlas and Science Matrix have row-level reconciliation queues, and the existing resource inventories have one clearance crosswalk. **All 24 pilot encounters remain draft and release-blocked.** Engineering evidence establishes fixture behaviour and default-build exclusion. Approval requires independent reviewers, an exact release snapshot, and an operator-trusted signature.

## Authoritative inventory

| Source | How this report uses it |
| --- | --- |
| [Pilot validation and factual evidence register](https://app.notion.com/p/424ff1fabf1881dc9fffcc5cdf63546d), [LLC-45](https://livinglearningcompass.atlassian.net/browse/LLC-45) and [repository review manifest](../content/staging/llc45-pilot-review-manifest.json) | 24 unique encounter keys, 55 factual or facilitation claim IDs across 22 cases, and four policy IDs. Existing wording, concept and pedagogy overlays remain linked by ID. |
| [Master Knowledge Atlas](https://app.notion.com/p/424ff1fabf18815080f0c49380828fa6), [canonical mathematics and science registry](https://app.notion.com/p/424ff1fabf1881b7bbcbd358ae1a3c92), [LLC-55](https://livinglearningcompass.atlassian.net/browse/LLC-55) and [LLC-88](https://livinglearningcompass.atlassian.net/browse/LLC-88) | Four approved doorways and 812 navigation IDs. Cross-check existing labels and source identifiers. Keep canonical ownership and offering coverage separate. |
| [Science consolidation and release readiness](https://app.notion.com/p/424ff1fabf1881409717eeae6b9f1f74) and [Science Matrix integration](SCIENCE_MATRIX_INTEGRATION.md) | Original 262 source rows and their internal, cross-domain and held partitions. The source register and inspector remain authoritative for provenance. |
| [Living Resource Library](https://app.notion.com/p/424ff1fabf1881daadddc8d2864a0e5c), [LLC-87](https://livinglearningcompass.atlassian.net/browse/LLC-87) and [third-party IP register](THIRD_PARTY_IP_REGISTER.md) | Distinguish work, edition, translation, performance, recording, image file, guide and individual video. Crosswalk existing inventory records and rights evidence without duplicating the catalogue. |
| [Founder pedagogical charter](https://app.notion.com/p/421ff1fabf1881e784efd85fe58bfa2e), [economic interdependence requirements](https://app.notion.com/p/42dff1fabf1881a28788f2c8f2b22522), [LLC-63](https://livinglearningcompass.atlassian.net/browse/LLC-63) and [MVP acceptance register](https://app.notion.com/p/42bff1fabf188185a007c2c9efa10606) | English parent-facing ages 6–9, India-first. Internal Living Thinking Practices, contextual questions, meaningful optional expression, parent discretion, and private reflection without assessment or recording. |

The following CSVs are **review overlays**. Row keys refer to the existing registries. No overlay is imported by runtime, added to a retrieval corpus, or eligible for signing.

- [Pilot encounter packets](review/editorial-readiness/pilot-encounters.csv) and [55 claims plus four policy records](review/editorial-readiness/claim-evidence.csv) include bounded proposed text, passage locators, dated access evidence, alternative child responses, natural vocabulary, optional expression, safety, canonical candidates and reviewer roles. [Source access results](review/editorial-readiness/source-access.csv).
- [Atlas candidates](review/editorial-readiness/atlas-candidates.csv) cover all 123 matched routes, including 15 ambiguous routes. The 689 other labels remain browsable. Even a good contextual match needs an approved exact concept link and eligible content. Record reuse across doorways is legitimate; combining different meanings under one stable ID is not.
- [Science relationships](review/editorial-readiness/science-relationships.csv) preserve all 262 rows and original direction and labels. The 212 internal, 14 science–math and 36 held records remain distinct. The 14 cross-domain rows contain 13 unique typed pairs. Six unordered-pair repeats overall need editorial reconciliation. Eleven quarantined rows remain in the held partition. The overlay records first-pass semantic triage and exceptions, rather than certifying the evidence behind every science relationship.
- [Resource clearance](review/editorial-readiness/resource-clearance.csv) contains 198 inventory occurrences, not distinct works: 37 runtime-candidate inventory rows, eight rights rows, seven work-crosswalk rows, 93 cultural/literary references and 53 video entries. Treat unresolved or grouped entries as locators to research, not exact content. Parent links, embedding/playback, copying, adaptation, ingestion and commercial redistribution need separate decisions.

## Material decisions for reviewers

### Pilot encounter evidence

The source register carried 55/55 historical evidence references. This pass re-opened 60 source endpoints; 53 returned content, including a verification shell for Open Library. The claim packet distinguishes directly corroborated wording, contextual interpretation, guidance and policy. Two specific claims retain historical support with partial fresh corroboration. The Gopalan square-tile sikku study returned 403 at the checked DOI, journal and university routes. Azim Premji and IGNCA help substantiate local variation without replacing the exact study. The USGS detection study returned 403; alternate sampling guidance supports cautious interpretation without duplicating the detection study. The Delhi teaching PDF directly supports once-only object counts even though IGNOU returned 503. An HTTP response alone does not establish factual support or authenticity.

Early maths and science examples use staged IDs as review candidates only. In particular, review N58 equal partitioning separately from the existing N64 equivalence offering, and avoid duplicating N41 equal groups. Pressure to cover a curriculum must never convert an optional later question into a requirement. Any curriculum labels in the external UK sources provide subject references and do not establish Indian alignment or readiness.

### Atlas and Science Matrix

The Atlas register flags familiar-word collisions in context: neighbourhood jobs versus mechanical work, civil transport versus transport in organisms, musical listening versus reciprocal listening, stewardship versus mathematical conservation, and statistical versus commercial distribution. Ambiguous candidates stay separate where valid perspectives coexist. Candidate ownership for placeholder IDs and label-only entries remains open. Related offerings, context-specific entry points and aliases have different meanings and require separate reviewer decisions.

For Science, optical reflection to magnetism remains quarantined. Biology transport to plant structure, evolution to fossils, and science ethics to conservation have repeated or reciprocating source pairs. Review physical versus conceptual direction for ordinary lunar phases, seasonal daylight, respiration versus breathing, and current versus voltage. Supported examples may be optional bridges, such as plotting repeated seed observations or examining how material durability affects buying decisions. They must never act as hard prerequisites, linear learning paths, or gates that label children. Held cultural history, livelihoods and enterprise rows need exact endpoints and a relevant example rather than a cross-domain association inferred by title.

### Resource and safety review

Verified landing pages give strong identity evidence for Lenbachhaus's Kandinsky, MoMA's Van Gogh and the Met's Hokusai; they do not clear every reproduction. The exact Hokusai museum object is JP10, and commercial open-access claims must be checked for the exact selected asset. Commons shows a CC BY-SA 4.0 license for the Kandinsky candidate, and the Goedhart *Clair de lune* page identifies CC BY 3.0 for the recording. Both require a separate attribution and permitted-use check. For Cage, the composition record is available, but score, recording and synchronization rights remain separate and no particular recording is selected. The bansuri recording requires exact version and rights holder verification. The StoryWeaver landing shell was retrievable without verifying the edition and licence. Project Gutenberg identification of Tagore texts leaves Indian rights, translation, illustration and edition checks open. NASA seasons duplicate references need one verified work/asset ID. No commercial reuse or ingestion decision is inferred from a general publisher notice.

Keep books, references, activities, music, art, projects and expression optional and independently expandable. Accessibility review must confirm captions/transcripts or an equivalent, readable descriptions, safe materials, and an India access route where an external platform matters. Local original activities still need editorial, safety and applicability review. Allow silence, changed approach, direct explanation on request and pause. Preserve private Inner Compass as voluntary and unrecorded. Handle hazards before inquiry and do not treat a bounded heuristic as safeguarding certification.

### Seven Golden Inquiry Cases

These fixture cases are separate from the 24 pilot keys. See the [first staging pack](../content/staging/gic-001-resource-pack.json), [six later cases](../content/staging/gic-002-to-007-resource-pack.json) and [runtime contract](CONTEXTUAL_INQUIRY_ACCEPTANCE.md).

| Case | Editorial check before any release |
| --- | --- |
| GIC-001 seasonal daylight | Separate daily rotation, changing seasonal daylight and weather. The child may be noticing clouds or room lighting. Use latitude-appropriate wording and safe observation. |
| GIC-002 egg structure | Separate development from appearance and prepared-food observation. Uncertainty about what is inside does not license handling raw eggs or making claims about a particular egg. |
| GIC-003 ocean plastic | Keep observed material, possible routes and inferred consequences distinct. Safe alternatives avoid handling litter or sensitive location data. |
| GIC-004 ant load | Compare visible load and movement without disturbance or generalizing to all ants. Present measurement or drawing as optional. |
| GIC-005 flocks | Formation can be observed; a single sighting cannot establish migration, motivation or causal function. |
| GIC-006 thunder | Light reaches an observer sooner than sound; distance estimates are approximate. Outdoor investigation during a storm is inappropriate. |
| GIC-007 indirect evidence | Distinguish a clue from confirmation and compare alternative explanations; indirect evidence does not license a historical date or inferred encounter. |

## Runtime and engineering verification

All runs used the baseline application code. This change adds editorial documentation only. The [existing pinned hosted run](https://github.com/selvasunee24omega-ui/learning-compas/actions/runs/48334547068), [database prototype](https://github.com/selvasunee24omega-ui/learning-compas/actions/runs/48334547111), and [migration smoke](https://github.com/selvasunee24omega-ui/learning-compas/actions/runs/48334547107) passed. A fresh local rerun covered the build, library inventory, math import, pilot structural validation and toolkit validation. All 284 unit checks passed. Browser results were 28 default, five isolated authored contextual, 18 authorized signed synthetic, five Family/admin and three Timeline. The 23 default fixture skips were exercised in the separate contextual and signed runs. Inherited journal and adaptive checks passed at phone and desktop widths.

The default browser suite explicitly checks unsigned contextual exclusion and honest Atlas gaps. Standard bundle inspection also found none of five staged markers spanning the pilot, matrix, candidate artwork and draft GIC pack. Isolated fixtures exercised contextual question changes, vocabulary, independently open resource groups, expression and protected visuals. Additional probes exercised ambiguous/unavailable/misleading-premise gaps, sensitive parent preview, safety precedence, refusal, and an initially empty Timeline. The authenticated app additionally passed synthetic provider, persistence and Timeline journeys at 390 px and 1280 px. Confirmed Timeline records link to actual synthetic observations. These tests do not run the 24 unpublished editorial encounters end to end as approved content or prove general uncertainty or safety handling.

## Founder approval queue

| Order | Responsible role | Exact next action |
| --- | --- | --- |
| 1 | Founder and editorial lead | Name independent reviewers for mathematics, science/engineering, language, cultural arts/music and safeguarding. Agree which pilot packages to review first without reducing the 24-case gate. |
| 2 | Independent subject and pedagogy reviewers | Use stable claim and encounter IDs. Record approve/revise/reject against exact authored wording, sources, qualifications and dated sign-off. Resolve the tightly bounded historical source gaps, duplicate offerings, and cultural wording. |
| 3 | Knowledge steward and disciplinary readers | Resolve Atlas owner collisions and approve canonical route-to-offering links individually. Record merge decisions for repeated Science rows. Keep ambiguous or held relationships quarantined until an exact example and evidence are accepted. |
| 4 | Rights and accessibility reviewers | Establish exact edition or asset and separate linking/reproduction/adaptation/commercial rights. Verify source stability, caption/transcript, accessible alternatives, India availability, age suitability and permitted use. Record each gap rather than substituting unrelated works. |
| 5 | Editorial operator and safety reviewer | After external sign-off, prepare the existing immutable toolkit snapshot and independent evidence manifest, bind its digest, sign with separately trusted credentials and verify withdrawals. Run the actual selected version in an isolated preview before any release decision. |
| 6 | Founder and pilot lead | Review the 24 encounter-specific acceptance results and separate safeguards. Decide on pilot authorization with documented consent; maintain the verified synthetic-only state until then. |
