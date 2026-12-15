-- Isolated administrative schema prototype; no runtime grants.
BEGIN;
CREATE SCHEMA llc_admin;
REVOKE ALL ON SCHEMA llc_admin FROM PUBLIC;
CREATE TABLE llc_admin.staff(id uuid PRIMARY KEY, active boolean NOT NULL DEFAULT false);
CREATE TABLE llc_admin.staff_role(staff_id uuid REFERENCES llc_admin.staff(id), role text CHECK(role IN ('administrator','editor','reviewer','release-manager','support','privacy-safety')), PRIMARY KEY(staff_id,role));
CREATE TABLE llc_admin.session(id uuid PRIMARY KEY, staff_id uuid NOT NULL REFERENCES llc_admin.staff(id), expires_at timestamptz NOT NULL, mfa_verified boolean NOT NULL DEFAULT false, revoked boolean NOT NULL DEFAULT true);
CREATE TABLE llc_admin.audit_event(id uuid PRIMARY KEY, staff_id uuid NOT NULL REFERENCES llc_admin.staff(id), action text NOT NULL CHECK(action IN ('staff.manage','health.read','content.edit','content.review','release.approve','account.support','privacy.request','safety.manage','audit.read','usage.aggregate')), occurred_at timestamptz NOT NULL DEFAULT clock_timestamp(), outcome text NOT NULL CHECK(outcome IN ('allowed','denied')));
DO $$ DECLARE t text; BEGIN
 FOREACH t IN ARRAY ARRAY['staff','staff_role','session','audit_event'] LOOP
 EXECUTE format('ALTER TABLE llc_admin.%I ENABLE ROW LEVEL SECURITY',t);
 EXECUTE format('ALTER TABLE llc_admin.%I FORCE ROW LEVEL SECURITY',t);
 END LOOP;
END $$;
REVOKE ALL ON ALL TABLES IN SCHEMA llc_admin FROM PUBLIC;
CREATE FUNCTION llc_admin.reject_audit_change() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'Audit event immutable'; END $$;
CREATE TRIGGER immutable_audit BEFORE UPDATE OR DELETE OR TRUNCATE ON llc_admin.audit_event FOR EACH STATEMENT EXECUTE FUNCTION llc_admin.reject_audit_change();
COMMIT;
