-- Prototype predicate only. No runtime grants or permissive RLS policies.
BEGIN;
CREATE FUNCTION llc.permitted(p_account uuid,p_family uuid,p_child uuid,p_operation text,p_purpose text)
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path = pg_catalog AS $$
 SELECT COALESCE(
 p_operation IN ('read','write','export','delete') AND length(trim(p_purpose))>0
 AND EXISTS (SELECT 1 FROM llc.membership m WHERE m.account_id=p_account AND m.family_id=p_family AND m.active)
 AND EXISTS (SELECT 1 FROM llc.child c WHERE c.family_id=p_family AND c.id=p_child AND c.active)
 AND EXISTS (SELECT 1 FROM llc.child_grant g WHERE g.account_id=p_account AND g.family_id=p_family AND g.child_id=p_child AND g.operation=p_operation AND g.active)
 AND (p_operation='delete' OR EXISTS (SELECT 1 FROM llc.consent c WHERE c.family_id=p_family AND c.child_id=p_child AND c.purpose=p_purpose AND c.active)),false);
$$;
REVOKE ALL ON FUNCTION llc.permitted(uuid,uuid,uuid,text,text) FROM PUBLIC;
COMMIT;
-- Caller-supplied account is NOT authentication. Predicate is deliberately not wired to RLS.
-- Forced RLS with no policies remains deny-all for ordinary roles.
-- Future trusted identity adapter and narrowly privileged lookup must be reviewed before enabling access.
