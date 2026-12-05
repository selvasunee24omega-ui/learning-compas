# Living Timeline integration handover

Independent prototype; not release approval. Founder directed completion of independent work before family architecture (LLC-11/17/25). PR #34 remains draft.

## Integration boundaries
Use reviewed signed canonical event records and explicit actual encounter confirmation. Pass authorized child context into a shared repository adapter; never trust UI scope. No new localStorage key, sample migration, inferred exposure, prepopulation or automatic restoration. Shared encounter participation explicitly confirmed per child. Retain stable child identity across developmental bands. Keep future Multiple Lenses deferred.

## Components
living-timeline.ts: chronology and eligible projection; living-timeline-actions.ts: synthetic save/caption/remove reducer; living-timeline-view.tsx: read-only view; living-timeline-preview.tsx: fixture-only controls, not final UX. Dedicated browser fixture and CI config. Reviewed metadata revisions and encounter links require integration. Caption correction is not canonical date correction.

## Remaining acceptance gates
Verify latest CI (b824782b95080bccff435d60e69210ed507ebee4 was running when checked). Manual screen reader, keyboard focus after deletion/dismissal, touch target and contrast checks; final responsive visual design. Replace fixture controls with encounter-linked UI, support all saved entries and source/encounter links. Validate signed event catalog and revision reconciliation. Implement shared authorized persistence, consent, cross-child isolation, deletion/export and stale-tab checks before production mounting. No pilot or merge approval implied.

## Prior verified baseline
Run 47466851938: 109 unit, 20 default browser, 2 timeline browser, 16 separate toolkit browser tests passed; inherited journal/adaptive checks passed. New action tests require fresh evidence.
