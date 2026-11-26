# Living Experience Shell v1 review

The draft is stacked on PR #11 at `d1b94c5`. Requirements come from the Notion [UI/UX Charter](https://app.notion.com/p/423ff1fabf18817396fec4afc39c72a1), [Master Charter](https://app.notion.com/p/421ff1fabf1881e784efd85fe58bfa2e), [Experience Composer](https://app.notion.com/p/423ff1fabf18813d94e0ce3308b37636) and [Regression Framework](https://app.notion.com/p/423ff1fabf1881a19395c475a6a70e5a), with Jira [LLC-5](https://livinglearningcompass.atlassian.net/browse/LLC-5), [LLC-8](https://livinglearningcompass.atlassian.net/browse/LLC-8), [LLC-15](https://livinglearningcompass.atlassian.net/browse/LLC-15), [LLC-17](https://livinglearningcompass.atlassian.net/browse/LLC-17), [LLC-36](https://livinglearningcompass.atlassian.net/browse/LLC-36), [LLC-45](https://livinglearningcompass.atlassian.net/browse/LLC-45) and [LLC-47](https://livinglearningcompass.atlassian.net/browse/LLC-47).

| Case | Browser coverage at 390 px and 1280 px |
| --- | --- |
| GIC-001 | Book, art, music and experiment switching. Report-driven continuation, direct explanation, pause, and saved evidence. |
| GIC-002 | Paper arch, contextual vocabulary, optional connections and permission to stop. |
| GIC-003 | Paper-only ocean plastic inquiry. Unit coverage also checks the safety hold for proposed water entry. |
| GIC-004 | Ant-load field observation, vocabulary, and editorial gap for a living book. |
| GIC-005 | Flock observation, vocabulary, optional connections and permission to stop. |
| GIC-006 | Recalled lightning and thunder sequence. Parent-requested explanation from signed subject knowledge. |
| GIC-007 | Crude oil → rock book → pebble observation → story → Cauvery → Kallanai → miniature irrigation → measurement and comparison. All seven panel actions on each nested experience, keyboard/focus return, browser Back, reload, independent drafts, linked question, exact raw words and explicit feedback submission. |

## Screenshots

Captured in Chromium using a locally signed test catalogue and synthetic family observations.

- [GIC-007 irrigation mathematics on mobile](gic-007-390-irrigation-math.png)
- [GIC-007 irrigation mathematics on desktop](gic-007-1280-irrigation-math.png)

## Reproduce

```sh
npm ci
npx playwright install chromium
npm run build
npm test
npm run validate:toolkit
node scripts/import-math.mjs
npx playwright test --grep-invert 'signed toolkit'
COMPASS_REVIEW_SCREENSHOTS_DIR="$PWD/docs/review/shell" node tests/run-toolkit-browser.mjs
```

Run the inherited journal and adaptive checks with the local preview as described in the Verify workflow. The signed-fixture script builds the catalogue through the same trusted-key, digest and rollback checks used by release builds, and verifies that the default bundle contains no fixture or draft titles. The two staging snapshots remain editorial inputs. A combined catalogue requires a single independently reviewed and signed snapshot for release.

## Release gates

The 13 new candidates need independent safety, accuracy, rights and access review. Living-book collections currently supply the explicit editorial gap where a qualifying title is absent. Curriculum coverage starts with the source-linked Compass Mathematics capacity example. Named board mappings, bilingual variants, family validation and manual screen-reader testing remain open. Voice capture remains disabled.
