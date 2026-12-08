BEGIN;
CREATE FUNCTION llc.guard_record_update() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog AS $$
BEGIN
 IF NEW.family_id IS DISTINCT FROM OLD.family_id OR NEW.child_id IS DISTINCT FROM OLD.child_id OR NEW.id IS DISTINCT FROM OLD.id OR NEW.kind IS DISTINCT FROM OLD.kind THEN
  RAISE EXCEPTION 'Record identity is immutable';
 END IF;
 IF NEW.revision IS DISTINCT FROM OLD.revision+1 THEN RAISE EXCEPTION 'Invalid revision'; END IF;
 RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION llc.guard_record_update() FROM PUBLIC;
CREATE TRIGGER guard_record_update BEFORE UPDATE ON llc.private_record FOR EACH ROW EXECUTE FUNCTION llc.guard_record_update();
COMMIT;
