-- Candidate migration for local Supabase only. Requires existing llc schema and auth schema.
BEGIN;
CREATE TABLE llc.provider_identity (
 issuer text NOT NULL CHECK(length(trim(issuer))>0),
 subject uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 account_id uuid NOT NULL REFERENCES llc.account(id),
 active boolean NOT NULL DEFAULT false,
 PRIMARY KEY(issuer,subject)
);
ALTER TABLE llc.provider_identity ENABLE ROW LEVEL SECURITY;
ALTER TABLE llc.provider_identity FORCE ROW LEVEL SECURITY;
REVOKE ALL ON llc.provider_identity FROM PUBLIC,anon,authenticated;
-- No client provisioning, no runtime grants. Trusted server mapping and verified
-- issuer binding must be implemented before exposing any private data.
COMMIT;
