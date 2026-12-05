# Living Timeline — data and privacy design (LLC-65)

Status: proposed, implementation gated. Founder scope approved 2026-12-05. Parent-mediated, optional visual reference; offline notebooking and any creative medium welcome. No prepopulation, recommendations, automatic enrichment or inferred exposure.

## Existing architecture
Inspected integration/mvp-consolidation-audit: src/journal.ts uses a single browser-local key, sample fallback, navigator.locks when available, v1 backup parser and explicit export. Journal has no child scope. src/main.tsx has learning-record timelines, not a verified historical timeline. Browser profile access is not authentication. Do not migrate sample or legacy entries into a child's timeline automatically.

## Proposed contracts
- Reviewed shared event: stable ID, revision, title, domain, location (optional), source reference, review status, historical start/end, precision, uncertainty and original date label. Use signed astronomical year (1 BCE = 0, 2 BCE = -1) for ordering; deep-time estimates normalized against an explicit reference epoch, retain original label and precision; no JS Date for historical chronology. Unknown dates remain unsorted, never invented.
- Private encounter record: opaque child scope, encounter ID, parent-confirmed actual exposure, learning date (optional), event ID and revision. Optional caption; no sensitive identifiers required. Save only through explicit action after exposure, never on resource delivery or topic matching. Deduplicate child/event, retain multiple confirmed encounter references; removal must not reappear automatically.
- Child scope is derived from an authorized parent context, not arbitrary UI input. Until parent/profile isolation and shared-device consent are implemented and verified, do not persist child-specific timeline data or expose it to pilots. Synthetic in-memory prototypes are permitted. No telemetry of child content.
- Reconcile journal backup format: versioned migration, reject malformed/foreign scope, no silent loss, explicit import confirmation, deletion/export scope and warning that exported copies persist. Legacy v1 remains readable without assigning ownership. No automatic migration of samples. Handle storage errors and stale tabs without overwriting other profiles.

## Acceptance gates
Empty and sample exclusion; explicit exposure and save; unrelated catalog records excluded; chronology across BCE/CE/deep time, ranges and uncertainty; duplicate handling; correction/removal; backup validation; cross-child and shared-device privacy; keyboard/mobile accessible co-view; dismissible offline note; no upload requirement. Independent content review and existing release gates unchanged.

## Next
Reconcile actual active integration branch, profile/consent architecture and reviewed event schema. Implement pure chronology and eligibility logic with synthetic tests first; persistence/UI only after privacy gate. No code, test or release claim in this design document.
