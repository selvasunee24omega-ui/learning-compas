# Notion knowledge import (LLC-90)

Notion holds most Learning Compass knowledge as prose and tables. The engine can only ground questions in structured records, so authored registries are brought into the repository through versioned snapshots.

## How it works

1. **Snapshot.** Copy a Notion registry page's 8-column table rows verbatim into `content/source/notion/<page>.md`, with front matter: `page`, `source` (Notion URL), `edited`, `fetched`, `expectedRows` (the count the page states) and `status: draft`. Keep the page's shared readiness and non-use guidance below the table.
2. **Import.** Run `npm run import:notion` for a dry run, then `node scripts/import-notion-registry.mjs --write`. The importer validates each row, checks every page against its stated row count, rejects duplicate keys, writes `content/staging/notion-inquiry-registry.json` and reads the file back to confirm.
3. **Check.** `--check` fails when the staged file no longer matches the snapshots; the unit tests run it.
4. **Use.** `registryDraftConcepts` turns records into draft collection concepts for the founder-lab draft preview. The family-facing `released` mode never shows them.

Records keep the registry subkey as the concept ID (`art:ART-SUB-…`). No new canonical IDs and no approval are created.

## Imported so far

| Page | Rows | Status |
| --- | --- | --- |
| R2.2-B2a — Visual arts and craft | 19 | draft |
| R2.2-B2b — Line, shape, form and colour | 27 | draft |
| R2.2-B2c — Texture, space, composition and observational drawing | 32 | draft |
| R2.2-B2d — Painting, sculpture, printmaking and craft | 31 | draft |
| R2.2-B2e — Visual interpretation, art history and creative revision | 26 | draft |

Visual arts is complete: 135 of the Atlas's 135 ART-SUB keys across 15 parents, with no duplicates.

Remaining arts pages, in order: B3a–B3d (music); B4 (movement); B5 (theatre); B6 (craft). R2.2-B7 lists known defects to correct before approval: provisional taxonomy, missing per-record IDs, rights and safety metadata. After arts come Domain 05 history 6–9 (74 specifications) and Domain 04 language 6–9.

## Known limitation

Matching uses the registry's own vocabulary. A child's everyday phrasing ("the sky touches the land" for horizon) needs reviewed everyday-word candidates, as for science in `everyday-alias-candidates.json`.
