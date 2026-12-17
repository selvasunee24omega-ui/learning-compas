-- Candidate migration for local Supabase only. Google sign-in for parents (founder request, 15 Dec 2026).
-- A parent who signs in with Google for the first time gets their own account and family; later sign-ins
-- reuse the same binding. Children are added inside that family as before (one Google login, many children).
-- Only a GoTrue user whose identities include a verified Google identity can register this way.
BEGIN;
CREATE FUNCTION llc.register_google_parent(p_issuer text, p_subject uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE v_account uuid; v_family uuid;
BEGIN
 IF p_issuer IS NULL OR length(trim(p_issuer))=0 THEN RAISE EXCEPTION 'Invalid issuer'; END IF;
 SELECT account_id INTO v_account FROM llc.provider_identity WHERE issuer=p_issuer AND subject=p_subject;
 IF FOUND THEN
  IF NOT EXISTS(SELECT 1 FROM llc.provider_identity WHERE issuer=p_issuer AND subject=p_subject AND active) THEN
   RAISE EXCEPTION 'Access denied';
  END IF;
  RETURN v_account;
 END IF;
 IF NOT EXISTS(
  SELECT 1 FROM auth.users u JOIN auth.identities i ON i.user_id=u.id
  WHERE u.id=p_subject AND i.provider='google' AND u.email_confirmed_at IS NOT NULL
    AND (u.banned_until IS NULL OR u.banned_until<now())
 ) THEN RAISE EXCEPTION 'Access denied'; END IF;
 v_account:=gen_random_uuid(); v_family:=gen_random_uuid();
 INSERT INTO llc.account(id) VALUES(v_account);
 INSERT INTO llc.family(id) VALUES(v_family);
 INSERT INTO llc.membership(family_id,account_id,active) VALUES(v_family,v_account,true);
 INSERT INTO llc.provider_identity(issuer,subject,account_id,active) VALUES(p_issuer,p_subject,v_account,true);
 RETURN v_account;
END $$;
REVOKE ALL ON FUNCTION llc.register_google_parent(text,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION llc.register_google_parent(text,uuid) TO llc_local_runtime;
COMMIT;
