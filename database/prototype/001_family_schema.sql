-- Design prototype only; no deployment or real data.
BEGIN;
CREATE SCHEMA llc;
REVOKE ALL ON SCHEMA llc FROM PUBLIC;
CREATE TABLE llc.account (id uuid PRIMARY KEY);
CREATE TABLE llc.family (id uuid PRIMARY KEY);
CREATE TABLE llc.membership (
 family_id uuid REFERENCES llc.family(id), account_id uuid REFERENCES llc.account(id),
 active boolean NOT NULL DEFAULT false, PRIMARY KEY(family_id,account_id)
);
CREATE TABLE llc.child (
 family_id uuid REFERENCES llc.family(id), id uuid NOT NULL,
 nickname text, band text NOT NULL DEFAULT 'unknown' CHECK(band IN ('unknown','0-3','3-6','6-9','9-12','12-15','15-18')),
 active boolean NOT NULL DEFAULT false, revision bigint NOT NULL DEFAULT 1 CHECK(revision>0),
 PRIMARY KEY(family_id,id)
);
CREATE TABLE llc.child_grant (
 family_id uuid NOT NULL, child_id uuid NOT NULL, account_id uuid NOT NULL,
 operation text NOT NULL CHECK(operation IN ('read','write','export','delete')),
 active boolean NOT NULL DEFAULT false,
 PRIMARY KEY(family_id,child_id,account_id,operation),
 FOREIGN KEY(family_id,child_id) REFERENCES llc.child(family_id,id),
 FOREIGN KEY(family_id,account_id) REFERENCES llc.membership(family_id,account_id)
);
CREATE TABLE llc.consent (
 family_id uuid NOT NULL, child_id uuid NOT NULL, purpose text NOT NULL,
 active boolean NOT NULL DEFAULT false, revision bigint NOT NULL DEFAULT 1 CHECK(revision>0),
 PRIMARY KEY(family_id,child_id,purpose),
 FOREIGN KEY(family_id,child_id) REFERENCES llc.child(family_id,id)
);
CREATE TABLE llc.private_record (
 family_id uuid NOT NULL, child_id uuid NOT NULL, id uuid NOT NULL,
 kind text NOT NULL, revision bigint NOT NULL DEFAULT 1 CHECK(revision>0), payload jsonb NOT NULL,
 PRIMARY KEY(family_id,child_id,id),
 FOREIGN KEY(family_id,child_id) REFERENCES llc.child(family_id,id)
);
-- Fail closed: no policies or runtime grants until trusted identity integration.
ALTER TABLE llc.account ENABLE ROW LEVEL SECURITY;
ALTER TABLE llc.family ENABLE ROW LEVEL SECURITY;
ALTER TABLE llc.membership ENABLE ROW LEVEL SECURITY;
ALTER TABLE llc.child ENABLE ROW LEVEL SECURITY;
ALTER TABLE llc.child_grant ENABLE ROW LEVEL SECURITY;
ALTER TABLE llc.consent ENABLE ROW LEVEL SECURITY;
ALTER TABLE llc.private_record ENABLE ROW LEVEL SECURITY;
ALTER TABLE llc.account FORCE ROW LEVEL SECURITY;
ALTER TABLE llc.family FORCE ROW LEVEL SECURITY;
ALTER TABLE llc.membership FORCE ROW LEVEL SECURITY;
ALTER TABLE llc.child FORCE ROW LEVEL SECURITY;
ALTER TABLE llc.child_grant FORCE ROW LEVEL SECURITY;
ALTER TABLE llc.consent FORCE ROW LEVEL SECURITY;
ALTER TABLE llc.private_record FORCE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA llc FROM PUBLIC;
COMMIT;
