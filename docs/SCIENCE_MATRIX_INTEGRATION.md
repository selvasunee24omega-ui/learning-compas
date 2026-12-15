# Science Knowledge Matrix integration

**9 December 2026 · Unified MVP candidate · Editorial staging only**

This checkpoint completes the PR #40 transfer verification on the branch for [PR #39](https://github.com/selvasunee24omega-ui/learning-compas/pull/39). The India-first, parent-facing ages 6–9 MVP retains its existing inquiry and editorial release rules. Production and deployment are outside this integration.

## Commit and file evidence

| Item | Evidence |
| --- | --- |
| Science source | [PR #40](https://github.com/selvasunee24omega-ui/learning-compas/pull/40) head `fae3f6241f484c7951fcf53d10c62754c5fde54b`, based on `6ecb57f81a162be79548e38733177798a1a9646d` |
| Unified branch on entry | `7d9dfc2445383e902c5d51d082d5fb07bd211055` |
| Verified integration | `dfb380374ba536b9932c71d31fb56ae031f8c7be` |
| Existing transfer | All 33 paths already matched the source Git blobs at the unified head. The existing transfer is retained with zero edits to those 33 files. The 30 staging files came in via `6b265ce` and the inspector and two science tests via `99b8a2a`. |
| Existing documentation | `c6ca535` retained the science decision and roadmapped staging in the unified branch. [Decisions](DECISIONS.md) and [Roadmap](ROADMAP.md) retain their earlier entries and link this checkpoint. |
| New files | [Integration regression](../tests/science-integration.test.mjs) and this report |
| Runtime and pedagogy | No changes to application source, build wiring, pedagogy, internal Living Thinking Practices, or release controls. Existing isolated contextual tests still assert that parent guidance works without exposing internal practice labels. |

## Canonical IDs and release behavior

- The 137 unique staged `science:SCI-…` identifiers match the 137 science identifiers in the [canonical registry](https://app.notion.com/p/424ff1fabf1881b7bbcbd358ae1a3c92). This verifies identifier identity against the registry snapshot. Semantic ownership and runtime admission still require separate review.
- All 262 original rows are represented exactly once by the 212 internal draft edges, 14 science-to-math source rows, or 36 held rows. The matrix has 256 unordered pairs. The cross-domain endpoint review groups one repeated directed typed pair while retaining both source rows, yielding 13 review candidates from 14 rows.
- All internal endpoints resolve in the staged science snapshot. All 14 cross-domain rows resolve against the staged science and math namespaces. With those registries, inspection still flags 35 raw rows with unresolved endpoints and 11 quarantined rows. These categories overlap with dispositions and should not be added. Every quarantined row is held. The endpoint-review sidecar explicitly marks the 11 quarantined rows ineligible and leaves the flag unset on 25 other held rows. The separate semantic review marks those 25 ineligible, and none is admitted by the existing release path. Missing eligibility is never an approval.
- The inspector emits zero runtime edges. Draft publication yields zero science concepts, edges, and offerings. The reviewed inquiry graph excludes draft science even when its identifier is known, and the retrieval pipeline returns a gap without an approved offering. The inspector is separate from the app and build entry points.

## Remaining gates

- Review the 35 unresolved raw endpoint rows and the 36 held dispositions, including Atlas owner collisions, candidate labels and quarantine. Endpoint existence alone does not establish equivalence, prerequisite semantics or a reviewed link.
- Complete independent scientific and pedagogical review, evidence/provenance checks, age and accessibility review, and rights/licensing clearance. The inspector's source URL records editorial provenance and does not establish scientific evidence.
- Provision a trusted signed release with withdrawal controls and verify runtime behavior against explicitly authorized data before considering publication. Engineering verification is evidence for staging only. Preserve the internal pedagogical framework and keep parent-facing guidance contextual.

## Verification

| Check | Result at the verified integration commit |
| --- | --- |
| Install, build, Living Library inventory, math import, toolkit validation | Passed. Normal browser bundle contained neither science staging version marker. |
| Unit and editorial regressions | 279 passed, zero failed or skipped. The 7 science-specific checks passed, including 3 new integration assertions. |
| Default Chromium suite | 26 passed, zero failed, 23 fixture-only skips. |
| Isolated browser fixtures | All 23 default skips ran separately and passed: 5 authored contextual inquiry cases and 18 signed toolkit cases. No production content was signed or activated. |
| Family and timeline suites | 5 family and 3 timeline cases passed. |
| Inherited journal and adaptive suite | Both passed at 390 and 1280 px. |
| Hosted database workflows | [Database prototype](https://github.com/selvasunee24omega-ui/learning-compas/actions/runs/48323557276) and [Supabase migration smoke](https://github.com/selvasunee24omega-ui/learning-compas/actions/runs/48323557244) passed against disposable PostgreSQL fixtures. |

The [Verify workflow log](https://github.com/selvasunee24omega-ui/learning-compas/actions/runs/48323557202/job/148372369904) contains individual results and step outcomes. Reproduce with the commands in [Verify](../.github/workflows/verify.yml). The Living Library workflow uses the same inventory script run by Verify.

## Retained PR #40 paths

- `content/staging/science-advanced-retrofit-inventory.json`
- `content/staging/science-biology-atlas-crosswalk.json`
- `content/staging/science-biology-owner-candidates.json`
- `content/staging/science-biology-reconciliation-inventory.json`
- `content/staging/science-biology-scope-reconciliation-v1.json`
- `content/staging/science-concepts-v1.json`
- `content/staging/science-cross-workstream-reuse.json`
- `content/staging/science-ec-mt-fm-inquiry-v1.json`
- `content/staging/science-ec-mt-fm-parent-vocabulary-v1.json`
- `content/staging/science-en-we-es-hb-si-inquiry-v1.json`
- `content/staging/science-en-we-es-hb-si-parent-vocabulary-v1.json`
- `content/staging/science-gic-context-candidates.json`
- `content/staging/science-inquiry-consolidated-v1.json`
- `content/staging/science-inquiry-context-links.json`
- `content/staging/science-living-systems-inquiry-v1.json`
- `content/staging/science-living-systems-parent-vocabulary-v1.json`
- `content/staging/science-matrix-reconciliation.json`
- `content/staging/science-matrix-review.json`
- `content/staging/science-parent-vocabulary-consolidated-v1.json`
- `content/staging/science-parent-vocabulary-dimensions-a-v1.json`
- `content/staging/science-parent-vocabulary-enriched-v1.json`
- `content/staging/science-pedagogy-context-candidates.json`
- `content/staging/science-rich-inquiry-gap-register.json`
- `content/staging/science-teaching-extension-context-candidates.json`
- `content/staging/science-teaching-extension-index.json`
- `content/staging/science-teaching-extensions-v1.json`
- `content/staging/science-teaching-records-v1.json`
- `content/staging/science-vocabulary-context-v1.json`
- `content/staging/science-vocabulary-library-v1.json`
- `content/staging/science-vocabulary-parent-use-policy.json`
- `scripts/inspect-science-matrix.mjs`
- `tests/science-concepts-review.test.mjs`
- `tests/science-matrix-review.test.mjs`
