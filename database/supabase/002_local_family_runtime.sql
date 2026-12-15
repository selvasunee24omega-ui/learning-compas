-- Trusted server only. Apply to an isolated synthetic database.
BEGIN;
CREATE ROLE llc_local_runtime NOLOGIN NOSUPERUSER NOBYPASSRLS;
GRANT USAGE ON SCHEMA llc TO llc_local_runtime;
GRANT SELECT ON llc.provider_identity,llc.membership,llc.child,llc.child_grant,llc.consent TO llc_local_runtime;
GRANT INSERT,UPDATE ON llc.child,llc.child_grant,llc.consent TO llc_local_runtime;
GRANT SELECT,INSERT,UPDATE,DELETE ON llc.private_record TO llc_local_runtime;
GRANT EXECUTE ON FUNCTION llc.permitted(uuid,uuid,uuid,text,text) TO llc_local_runtime;

CREATE FUNCTION llc.local_account() RETURNS uuid LANGUAGE sql STABLE
SET search_path=pg_catalog AS $$ SELECT nullif(current_setting('llc.account',true),'')::uuid $$;
CREATE FUNCTION llc.local_family(p_family uuid) RETURNS boolean LANGUAGE sql STABLE
SET search_path=pg_catalog AS $$
 SELECT EXISTS(SELECT 1 FROM llc.membership WHERE account_id=llc.local_account() AND family_id=p_family AND active);
$$;
REVOKE ALL ON FUNCTION llc.local_account(),llc.local_family(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION llc.local_account(),llc.local_family(uuid) TO llc_local_runtime;
CREATE POLICY local_identity ON llc.provider_identity FOR SELECT TO llc_local_runtime USING (
 issuer=current_setting('llc.issuer',true) AND subject=nullif(current_setting('llc.subject',true),'')::uuid AND active
);
CREATE POLICY local_membership ON llc.membership FOR SELECT TO llc_local_runtime USING (account_id=llc.local_account());
CREATE POLICY local_child ON llc.child TO llc_local_runtime USING(llc.local_family(family_id)) WITH CHECK(llc.local_family(family_id));
CREATE POLICY local_consent ON llc.consent TO llc_local_runtime USING(llc.local_family(family_id)) WITH CHECK(llc.local_family(family_id));
CREATE POLICY local_grant ON llc.child_grant TO llc_local_runtime
 USING(account_id=llc.local_account() AND llc.local_family(family_id))
 WITH CHECK(account_id=llc.local_account() AND llc.local_family(family_id));
CREATE FUNCTION llc.local_record(p_family uuid,p_child uuid,p_operations text[]) RETURNS boolean
 LANGUAGE sql STABLE SET search_path=pg_catalog AS $$
 SELECT p_family=nullif(current_setting('llc.family',true),'')::uuid
    AND p_child=nullif(current_setting('llc.child',true),'')::uuid
    AND current_setting('llc.operation',true)=ANY(p_operations)
    AND llc.permitted(llc.local_account(),p_family,p_child,current_setting('llc.operation',true),'learning');
$$;
REVOKE ALL ON FUNCTION llc.local_record(uuid,uuid,text[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION llc.local_record(uuid,uuid,text[]) TO llc_local_runtime;
CREATE POLICY local_read ON llc.private_record FOR SELECT TO llc_local_runtime
 USING(llc.local_record(family_id,child_id,ARRAY['read','write','export','delete']));
CREATE POLICY local_create ON llc.private_record FOR INSERT TO llc_local_runtime
 WITH CHECK(llc.local_record(family_id,child_id,ARRAY['write']));
CREATE POLICY local_update ON llc.private_record FOR UPDATE TO llc_local_runtime
 USING(llc.local_record(family_id,child_id,ARRAY['write'])) WITH CHECK(llc.local_record(family_id,child_id,ARRAY['write']));
CREATE POLICY local_delete ON llc.private_record FOR DELETE TO llc_local_runtime
 USING(llc.local_record(family_id,child_id,ARRAY['delete']));
COMMIT;
