-- Local synthetic fixture only. No delete or export grant.
GRANT INSERT ON llc.private_record TO llc_fixture_caregiver;
GRANT UPDATE(payload,revision) ON llc.private_record TO llc_fixture_caregiver;
CREATE POLICY fixture_record_insert ON llc.private_record FOR INSERT TO llc_fixture_caregiver WITH CHECK (revision=1 AND llc.permitted(llc.fixture_account(),family_id,child_id,'read','learning') AND llc.permitted(llc.fixture_account(),family_id,child_id,'write','learning'));
CREATE POLICY fixture_record_update ON llc.private_record FOR UPDATE TO llc_fixture_caregiver USING (llc.permitted(llc.fixture_account(),family_id,child_id,'write','learning')) WITH CHECK (llc.permitted(llc.fixture_account(),family_id,child_id,'write','learning'));
