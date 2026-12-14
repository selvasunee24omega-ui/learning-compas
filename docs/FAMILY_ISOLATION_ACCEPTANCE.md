# Family isolation acceptance (LLC-44)

The founder's decision of 5 December 2026 makes family-first isolation mandatory before any real family uses the app: "No real pilot until verified." This page maps each required case to the tests that check it, at each layer.

## Layers

| Layer | Where | Runs in CI |
| --- | --- | --- |
| Policy and adapters | `tests/family-isolation-acceptance.test.mjs`, one test per required case, plus the existing `tests/family-*.test.mjs` | `npm test` (Verify) |
| Database row-level security | `database/prototype/test_security.sql`, `test_fixture_identity.sql`, `test_admin_schema.sql` | Database prototype |
| Migrations under Supabase roles | `database/supabase/*.sql` | Supabase migration smoke |
| Server, database and browser together | `tests/local-family-integration.mjs`, started by `scripts/start-local-family.sh` with Postgres, GoTrue and the local family API | **Family isolation (server, database, browser)**, new on 14 Dec 2026. Before that it ran only by hand. |

## Required cases

| Case (5 Dec decision) | Policy and adapters | Server, database and browser |
| --- | --- | --- |
| One parent context, at least three independent child profiles | three children a, b, c with separate records | two families, several profiles |
| Stable opaque child IDs across age transitions; ages 0–18 configurable, MVP 6–9 | band change keeps the ID; bands 0–18; coverage only 6–9 | `profile-edit` keeps the ID |
| Explicit profile switching clears stale context | every operation rejects an earlier context; an in-flight workspace load is rejected | `journal` 409 on a stale context |
| Stale tabs | a tab opened before another tab switched cannot write | stale context rejected after re-select |
| Unauthorized cross-family access | both directions; forged family IDs; child unknown to the family | `select`, `consent`, `profile-edit`, `erase-child` → 403 across families; RLS rejects a cross-family insert (42501) |
| Unauthorized cross-child access | co-parent with a grant for one child only; partial operations; records claiming another child | sibling journal and timeline empty |
| Shared encounters: deliberate per-child association, independent observations, no sibling inference | same encounter recorded separately per child; deleting one leaves the other; engine context holds one child | — |
| Consent revocation | withdrawing stops read, write and export for that child only; deletion stays possible; revoked or expired session stops everything | withdrawal → 403 on journal, export, write and select; erase still works |
| Migration without assigning legacy ownership | nothing by default; confirmation needed; linked records together; synthetic samples never assigned; stale destination rejected; source preserved | — |
| Deletion and export | per child, confirmed, current, revision-checked; export holds only that child | export contents checked; erase leaves zero private records |
| AI and engine context isolation | engine context is one child; reflections excluded from non-reflective engines; mixed summaries rejected; the question engine reads only the typed words | — |
| Media | completion accepted only for the reserving child and tab | photo payloads rejected by the server (400) |

## Still open before a real pilot

- The trusted server is a local prototype (`server/local-family.mjs`), not a hosted, reviewed service. Hosting, secrets and an independent security review are still to come.
- Deletion and export are planned in the adapters and run locally; durable deletion jobs and deletion receipts do not exist yet.
- Consent records are local fixtures. A consent process reviewed by safeguarding and privacy reviewers is required.
- Browser shared-device behaviour is covered by `tests/family-profile.browser.ts` and the stack test, not on real phones.
