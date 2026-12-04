# Canonical UX reconciliation — 2026-12-03
Source: https://app.notion.com/p/42bff1fabf1881b188bac4d7d6403dd9 (UX Master Specification v0.1, UX-00). 85 candidate IDs, 50 partial and 35 not evidenced in prior static audit; no acceptance certification. Preserve 24 pilot experiences. The following maps canonical groups to audit surfaces, not new routes.
| Canonical IDs | Audit surfaces | Remaining gate |
|---|---|---|
| A01–A08 | S14 supporting navigation only | parent orientation, privacy/consent; account and family model conditional |
| B01–B07 | S01,S02,S03,S04,S05 | clarify context, intentions detail and sequencing |
| C01–C11 | S06,S07,S08,S09,S10 | verify all contextual panels, direct explanation, pause and return |
| D01–D08 | S05,S07 partial engine only | Atlas browsing, search and unavailable state not evidenced |
| E01–E08 | S08 | contextual resources; standalone library and saved shelf conditional |
| F01–F08 | S06,S08 | practice planning and printable delivery F04–06 gate; extended projects deferred |
| G01–G05 | S08,S09,S10 | simple expression core; rich collection G05 deferred |
| H01–H07 | S02,S03,S04,S09,S10,S11,S12,S13 | verify recall, branch, record management, privacy deletion |
| I01–I07 | S07,S08,S10 | basic descriptive Compass; advanced graph deferred |
| J01–J05 | S01,S06,S08 | contextual optional only; J05 deferred |
| K01–K11 | S06,S13,S14 | supporting states, accessibility, help, feedback; entitlement conditional |
## Verification evidence
Run 84: build, unit, math import and toolkit validation passed; browser 13 passed, 2 failed, 16 skipped; downstream signed toolkit browser and inherited regressions skipped. Failure: ambiguous journal hypothesis locator at 390/1280. Fix on active integration branch commit 9722197faf09df2f5e41bb712f51bf51ccc81ff2, run 85 in progress at observation. No certification until all required suites execute. Audit branch diverged from active integration; do not merge blindly. Exact run checkout differs from audit head test file, so retain commit-specific evidence.
## Scope control
No new feature families. Conditional accounts, goals, saved shelf, journal search depth, entitlement and printable delivery must be reconciled with approved scope; do not silently drop approved requirements. No production merge or release. This is group-level crosswalk; individual screen acceptance and current implementation verification remain open.
