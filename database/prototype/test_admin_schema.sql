BEGIN;
CREATE ROLE llc_admin_test_parent NOLOGIN;
DO $$ BEGIN
 IF has_schema_privilege('llc_admin_test_parent','llc_admin','USAGE') THEN RAISE EXCEPTION 'Parent schema access'; END IF;
 IF EXISTS(SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='llc_admin' AND c.relkind='r' AND (NOT c.relrowsecurity OR NOT c.relforcerowsecurity)) THEN RAISE EXCEPTION 'Missing RLS'; END IF;
END $$;
INSERT INTO llc_admin.staff(id) VALUES ('00000000-0000-0000-0000-000000000001');
INSERT INTO llc_admin.audit_event(id,staff_id,action,outcome) VALUES ('00000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000001','content.edit','denied');
DO $$ BEGIN
 BEGIN
 DELETE FROM llc_admin.audit_event;
 RAISE EXCEPTION 'Deletion unexpectedly succeeded';
 EXCEPTION WHEN raise_exception THEN
 IF SQLERRM <> 'Audit event immutable' THEN RAISE; END IF;
 END;
END $$;
ROLLBACK;
