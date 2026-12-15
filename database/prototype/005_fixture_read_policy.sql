-- Local fixture only; not a production Supabase policy.
CREATE ROLE llc_fixture_caregiver NOLOGIN NOBYPASSRLS;
GRANT USAGE ON SCHEMA llc TO llc_fixture_caregiver;
GRANT SELECT ON llc.fixture_identity,llc.membership,llc.child,llc.child_grant,llc.consent,llc.private_record TO llc_fixture_caregiver;
GRANT EXECUTE ON FUNCTION llc.fixture_account(),llc.permitted(uuid,uuid,uuid,text,text) TO llc_fixture_caregiver;
CREATE POLICY fixture_membership ON llc.membership FOR SELECT TO llc_fixture_caregiver USING (account_id=llc.fixture_account() AND active);
CREATE POLICY fixture_grant ON llc.child_grant FOR SELECT TO llc_fixture_caregiver USING (account_id=llc.fixture_account() AND active);
CREATE POLICY fixture_child ON llc.child FOR SELECT TO llc_fixture_caregiver USING (active AND EXISTS (SELECT 1 FROM llc.membership m WHERE m.family_id=child.family_id) AND EXISTS (SELECT 1 FROM llc.child_grant g WHERE g.family_id=child.family_id AND g.child_id=child.id AND g.operation='read'));
CREATE POLICY fixture_consent ON llc.consent FOR SELECT TO llc_fixture_caregiver USING (purpose='learning' AND EXISTS (SELECT 1 FROM llc.child c WHERE c.family_id=consent.family_id AND c.id=consent.child_id));
CREATE POLICY fixture_record_read ON llc.private_record FOR SELECT TO llc_fixture_caregiver USING (llc.permitted(llc.fixture_account(),family_id,child_id,'read','learning'));
-- No write/export/delete privileges. Metadata visibility is fixture-only.
