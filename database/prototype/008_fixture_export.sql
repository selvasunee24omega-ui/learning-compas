-- Local fixture only; export requires both read and export grants and learning consent.
CREATE FUNCTION llc.fixture_export(p_family uuid,p_child uuid)
RETURNS TABLE(id uuid,kind text,revision bigint,payload jsonb)
LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog AS $$
BEGIN
 IF NOT llc.permitted(llc.fixture_account(),p_family,p_child,'read','learning')
 OR NOT llc.permitted(llc.fixture_account(),p_family,p_child,'export','learning') THEN
 RAISE EXCEPTION 'Access denied' USING ERRCODE='42501';
 END IF;
 RETURN QUERY SELECT r.id,r.kind,r.revision,r.payload FROM llc.private_record r
 WHERE r.family_id=p_family AND r.child_id=p_child ORDER BY r.id;
END $$;
REVOKE ALL ON FUNCTION llc.fixture_export(uuid,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION llc.fixture_export(uuid,uuid) TO llc_fixture_caregiver;
-- Direct SELECT remains available for learning in this fixture; production export delivery requires trusted API.
