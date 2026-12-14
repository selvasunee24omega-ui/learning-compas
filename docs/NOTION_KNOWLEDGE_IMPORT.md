# Notion knowledge import (LLC-90)

Notion holds most Learning Compass knowledge as prose and tables. The engine can only ground questions in structured records, so authored registries are brought into the repository through versioned snapshots.

## How it works

1. **Snapshot.** Copy a Notion registry page's 8-column table rows verbatim into `content/source/notion/<page>.md`, with front matter: `page`, `source` (Notion URL), `edited`, `fetched`, `expectedRows` (the count the page states) and `status: draft`. Keep the page's shared readiness and non-use guidance below the table.
2. **Import.** Run `npm run import:notion` for a dry run, then `node scripts/import-notion-registry.mjs --write`. The importer validates each row, checks every page against its stated row count, rejects duplicate keys, writes `content/staging/notion-inquiry-registry.json` and reads the file back to confirm.
3. **Check.** `--check` fails when the staged file no longer matches the snapshots; the unit tests run it.
4. **Use.** `registryDraftConcepts` turns records into draft collection concepts for the founder-lab draft preview. The family-facing `released` mode never shows them.

Visual arts records keep the Atlas subkey as the concept ID (`art:ART-SUB-…`, `idStatus: atlas-subkey`). Music and movement pages key rows by an existing candidate parent and a branch name, so their IDs are review-local: `music:CAND-MUS-005/scale`, `movement:CAND-MOV-001/balance` (`idStatus: review-local`, with a `parent` field). These are not canonical IDs; R2.2-B7 says per-record IDs are still to be assigned. No new canonical IDs and no approval are created.

## Imported so far

| Page | Rows | Status |
| --- | --- | --- |
| R2.2-B2a — Visual arts and craft | 19 | draft |
| R2.2-B2b — Line, shape, form and colour | 27 | draft |
| R2.2-B2c — Texture, space, composition and observational drawing | 32 | draft |
| R2.2-B2d — Painting, sculpture, printmaking and craft | 31 | draft |
| R2.2-B2e — Visual interpretation, art history and creative revision | 26 | draft |

| R2.2-B3a — Music branch starter | 17 | draft |
| R2.2-B3b — Musical foundations and acoustics | 27 | draft |
| R2.2-B3c — Melody, raga, tala, notation and listening | 15 | draft |
| R2.2-B3d — Ensemble, improvisation, composition and traditions | 20 | draft |
| R2.2-B4 — Dance and movement | 35 | draft |
| R2.2-B5 — Theatre and dramatic expression | 33 | draft |
| R2.2-B6 — Craft technique | 36 | draft |

Visual arts is complete: 135 of the Atlas's 135 ART-SUB keys across 15 parents. Music: 79 records across 17 candidate parents. Movement: 35 records across 7 candidate parents. Theatre: 33 records under CAND-MOV-005, 006, 008 and 009 (`theatre:CAND-MOV-005/character`). Craft: 36 techniques under existing anchors ART-SUB-012-02, 03, 04, 06 and 10 (`craft:ART-SUB-012-03/fold-symmetry`); the B7b correction is recorded in the snapshot (knitting and crochet keep their 04 locator for traceability only and are not weaving). 318 records in total, no duplicates. All arts registry pages (B2–B6) are imported.

## Language 6–9 (Domain 04)

The Atlas holds language as teaching offerings, not inquiry registries. `scripts/import-notion-language.mjs` reads two verbatim Atlas snapshots (`atlas-d04-language-candidates.md`, 48 CAND-LAN labels; `atlas-d04-l2.3-language-6-9.md`, 45 active 6–9 offerings) and writes `content/staging/notion-language-6-9.json` (`--write`, `--check`). Each offering keeps its label, definition, modelling guidance, transfer and evidence/misconception. IDs are review-local (`language:CAND-LAN-011`).

The Atlas has no authored inquiry questions for language. So the collection has something to show, Claude drafted two questions and a plain topic per offering from its modelling guidance (`content/staging/language-question-candidates.json`). They are marked as not founder-authored and need founder review (LLC-91). Reading, speech and handwriting offerings carry the Atlas safeguard: persistent concerns go to a qualified professional, and the app does not diagnose.

## History and geography 6–9 (Domain 05)

`scripts/import-notion-history.mjs` reads three verbatim Atlas snapshots and joins them by specification key:
- `atlas-d05-h2.2-history-6-9.md`: 21 essential and 53 optional H2.2 specifications.
- `atlas-d05-h2.2-r-corrective.md`: corrective instruction overlays. These supersede each specification's original invitation, for example "seed pictures only as readiness".
- `atlas-d05-h2.2-r-acceptance.md`: acceptance overlays A1–A4, with observable evidence, contingent guidance, vocabulary and retrieval.

The output is `content/staging/notion-history-6-9.json`, which supports `--write` and `--check`. In the collection:
- Each specification's own parent prompt is its authored question.
- The corrected instruction is what to try together.
- The specification's intention is the parent's understanding.

IDs are review-local (`history:H2.2-E10`). Everyday words (map, river, festival, temple, grandparents…) are draft alias candidates, batch `history-6-9-2026-12-14`, for founder review.

Next: society (Domain 11, 29 specifications) and making (Domain 07), then health with a qualified reviewer. Relationships, self-inquiry and practical life wait on the founder decision recorded in LLC-91. R2.2-B7 lists known defects to correct before approval: provisional taxonomy, missing per-record IDs, rights and safety metadata. 

## Word sense (R2.2-B7 finding)

Registry vocabulary identifies a concept unless it is an everyday word with several senses. "Study", "rest", "direction", "balance", "beat", "pitch", "expression" and similar words are on a central list in `conceptMention.ts` and never resolve on their own, so "Why do I need to rest after running?" is a gap, not music. Everyday-word alias candidates are kept apart from a concept's own vocabulary: an alias leads to the concept, but its authored questions must still be relevant to the inquiry to lead the collection.

## Known limitation

Matching uses the registry's own vocabulary. A child's everyday phrasing ("the sky touches the land" for horizon) needs reviewed everyday-word candidates, as for science in `everyday-alias-candidates.json`.

## Society 6–9 (Domain 11)

`scripts/import-notion-society.mjs` reads the verbatim Atlas snapshot `atlas-d11-r3-society-6-9.md` and writes `content/staging/notion-society-6-9.json` (`--write`, `--check`). The snapshot holds the social sciences R3 table, 29 specifications (20 essential, 9 optional), and the R4 batch 7 evidence pointers. Each record keeps:
- the parent knowledge, used as the parent's understanding;
- the fictional invitation, used as what to try together;
- the misconception and the observable evidence;
- its R4 evidence pointer.

IDs are review-local (`society:R3-government`). The Atlas calls these original drafts, not validated factual records.

There are no authored questions; since #56 the engine builds them from the family's own words. Every society collection carries a safeguard: use fictional examples, and never ask about or label anyone's citizenship, beliefs or family circumstances. Attention and motivation are kept as knowledge without matching labels, because self-inquiry (CAND-INR-003, -007) owns them. Everyday words are in alias batch `society-6-9-2026-12-14`, for founder review.


## Practical making 6–9 (Domain 07)

The Atlas holds D07 practical making as prose checkpoints (P1–P6) with explanatory seeds, not as offerings tables. `atlas-d07-p1-p6-making.md` is the verbatim snapshot. `content/staging/making-seed-map.json` records which seeds became draft concepts and the everyday terms that find each one; Claude made those choices, and they are for founder review. `scripts/import-notion-making.mjs` checks that every definition, offering and golden-inquiry wording appears verbatim in the snapshot.

The result is 36 concepts: 11 materials (P1), 18 structures and machines (P2) and 7 energy and control (P3). Each concept carries its section's 6–9 offering and safety line. Three Atlas golden inquiry candidates are authored questions: folded paper, gears, and the AC thermostat.

Labels match family words too, so ambiguous single words get a qualifying phrase ("Bending under load", "Beams in structures"). "Block" and "blocking" joined the word-sense guard, so "tower of blocks" no longer reaches theatre blocking.

Next: health (Domain 08), which needs a qualified health reviewer before anything is staged.
