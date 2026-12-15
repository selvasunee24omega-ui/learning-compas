# Living Timeline — persistence gate

Status: blocked for real child data; synthetic UI/core may proceed. Existing journal browser storage is not an authorization boundary. Default-branch searches for consent/profile/privacy returned no matches, which is not evidence of absence. Reconcile active project-wide privacy work before implementation.

## Required integration contract
An authorized parent session supplies an opaque child scope through a trusted boundary. Every read/write/delete/export must verify parent entitlement to that scope; deny missing, expired or revoked authorization. Never trust a route parameter or dropdown as authorization. No child names, birth dates or photos needed for timeline records. Parent confirmation of actual exposure and explicit voluntary save are separate from consent to store personal data. Child assent respected; no required digital record.

Persistence adapter must be disabled by default until reviewed authorization, consent and shared-device controls exist. Do not create a parallel localStorage key or migrate legacy sample data. Use versioned, validated records with event revision and encounter reference; atomic writes, duplicate prevention and stale-session handling. Remove saved event and associated references on deletion; no automatic reappearance. Export only authorized scope with warning about copies; import validates ownership and requires confirmation. On sign-out/profile switch clear displayed state and cached private records; verify no stale tab can read or write another scope. No child-content telemetry.

## Release evidence required
Threat model and independent privacy review; tests for unauthorized scope, revoked consent, cross-child reads/writes, stale tabs, export/import, deletion, malformed data, storage failure, and empty initial state. Shared-device manual checks. Existing editorial and accessibility gates unchanged. No real child persistence or production mounting until evidence passes.

## Next
Identify authoritative project-wide parent/profile/consent architecture and owner; integrate against its actual interface. Until then use synthetic-only UI harness and verify core tests. This document is a gate, not implementation or compliance certification.
