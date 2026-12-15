-- Record consent decisions without storing child learning data in the history.
BEGIN;
CREATE TABLE llc.local_consent_history (
 family_id uuid NOT NULL,
 child_id uuid NOT NULL,
 actor uuid NOT NULL,
 purpose text NOT NULL CHECK (purpose='learning'),
 decision boolean NOT NULL,
 policy_version text NOT NULL CHECK (policy_version='local-preview-1'),
 decided_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 FOREIGN KEY(family_id,child_id) REFERENCES llc.child(family_id,id),
 FOREIGN KEY(family_id,actor) REFERENCES llc.membership(family_id,account_id)
);
ALTER TABLE llc.local_consent_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE llc.local_consent_history FORCE ROW LEVEL SECURITY;
REVOKE ALL ON llc.local_consent_history FROM PUBLIC;
GRANT INSERT ON llc.local_consent_history TO llc_local_runtime;
CREATE POLICY local_consent_history_append ON llc.local_consent_history
 FOR INSERT TO llc_local_runtime WITH CHECK(actor=llc.local_account() AND llc.local_family(family_id));
COMMIT;
