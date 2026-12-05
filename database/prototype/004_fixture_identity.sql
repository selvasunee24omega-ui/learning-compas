-- LOCAL FIXTURE ONLY. Not a Supabase authentication migration.
CREATE TABLE llc.fixture_identity (
 role_name name PRIMARY KEY,
 account_id uuid NOT NULL REFERENCES llc.account(id)
);
ALTER TABLE llc.fixture_identity ENABLE ROW LEVEL SECURITY;
ALTER TABLE llc.fixture_identity FORCE ROW LEVEL SECURITY;
REVOKE ALL ON llc.fixture_identity FROM PUBLIC;
-- Use session_user, not a caller-supplied UUID or custom setting.
-- This models distinct database login identities, not pooled web sessions.
CREATE FUNCTION llc.fixture_account() RETURNS uuid
LANGUAGE sql STABLE SECURITY INVOKER SET search_path=pg_catalog
AS $$ SELECT account_id FROM llc.fixture_identity WHERE role_name=session_user $$;
REVOKE ALL ON FUNCTION llc.fixture_account() FROM PUBLIC;
CREATE POLICY fixture_self ON llc.fixture_identity FOR SELECT USING (role_name=session_user);
-- No runtime grants or permissive private-record policy in this migration.
