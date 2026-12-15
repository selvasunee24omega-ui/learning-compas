-- Synthetic local fixture only. Dedicated non-login owner with narrowly scoped grants.
CREATE ROLE llc_fixture_deleter NOLOGIN NOBYPASSRLS;
GRANT USAGE ON SCHEMA llc TO llc_fixture_deleter;
GRANT SELECT ON llc.fixture_identity,llc.membership,llc.child,llc.child_grant TO llc_fixture_deleter;
GRANT SELECT(family_id,child_id,id,revision),DELETE ON llc.private_record TO llc_fixture_deleter;
CREATE POLICY fixture_delete_identity ON llc.fixture_identity FOR SELECT TO llc_fixture_deleter USING(role_name=session_user);
CREATE POLICY fixture_delete_membership ON llc.membership FOR SELECT TO llc_fixture_deleter USING(active AND account_id=(SELECT account_id FROM llc.fixture_identity WHERE role_name=session_user));
CREATE POLICY fixture_delete_grant ON llc.child_grant FOR SELECT TO llc_fixture_deleter USING(active AND operation='delete' AND account_id=(SELECT account_id FROM llc.fixture_identity WHERE role_name=session_user));
CREATE POLICY fixture_delete_child ON llc.child FOR SELECT TO llc_fixture_deleter USING(active AND EXISTS(SELECT 1 FROM llc.membership m WHERE m.family_id=child.family_id) AND EXISTS(SELECT 1 FROM llc.child_grant g WHERE g.family_id=child.family_id AND g.child_id=child.id));
CREATE POLICY fixture_delete_select ON llc.private_record FOR SELECT TO llc_fixture_deleter USING(EXISTS(SELECT 1 FROM llc.child c WHERE c.family_id=private_record.family_id AND c.id=private_record.child_id));
CREATE POLICY fixture_delete_record ON llc.private_record FOR DELETE TO llc_fixture_deleter USING(EXISTS(SELECT 1 FROM llc.child c WHERE c.family_id=private_record.family_id AND c.id=private_record.child_id));
CREATE FUNCTION llc.fixture_delete_record(p_family uuid,p_child uuid,p_id uuid,p_revision bigint) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
BEGIN
 DELETE FROM llc.private_record WHERE family_id=p_family AND child_id=p_child AND id=p_id AND revision=p_revision;
 RETURN FOUND;
END $$;
REVOKE ALL ON FUNCTION llc.fixture_delete_record(uuid,uuid,uuid,bigint) FROM PUBLIC;
ALTER FUNCTION llc.fixture_delete_record(uuid,uuid,uuid,bigint) OWNER TO llc_fixture_deleter;
GRANT EXECUTE ON FUNCTION llc.fixture_delete_record(uuid,uuid,uuid,bigint) TO llc_fixture_caregiver;
-- No payload SELECT grant, no direct caregiver DELETE grant, no production use.
