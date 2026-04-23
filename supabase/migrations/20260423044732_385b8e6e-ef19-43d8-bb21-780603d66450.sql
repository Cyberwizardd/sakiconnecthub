
-- Trigger to sync profile.verified and grant agent role when verification is approved
CREATE OR REPLACE FUNCTION public.sync_verification_approval()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'approved' AND (OLD.status IS DISTINCT FROM 'approved') THEN
    UPDATE public.profiles SET verified = true, updated_at = now() WHERE id = NEW.user_id;
    INSERT INTO public.user_roles (user_id, role)
      VALUES (NEW.user_id, 'agent')
      ON CONFLICT (user_id, role) DO NOTHING;
    RAISE LOG 'Verification approved for user %', NEW.user_id;
  ELSIF NEW.status = 'rejected' AND (OLD.status IS DISTINCT FROM 'rejected') THEN
    UPDATE public.profiles SET verified = false, updated_at = now() WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS verifications_status_sync ON public.verifications;
CREATE TRIGGER verifications_status_sync
AFTER UPDATE OF status ON public.verifications
FOR EACH ROW
EXECUTE FUNCTION public.sync_verification_approval();

-- Backfill: sync any already-approved verifications
UPDATE public.profiles p SET verified = true
FROM public.verifications v
WHERE v.user_id = p.id AND v.status = 'approved' AND p.verified = false;

INSERT INTO public.user_roles (user_id, role)
SELECT DISTINCT v.user_id, 'agent'::app_role
FROM public.verifications v
WHERE v.status = 'approved'
ON CONFLICT (user_id, role) DO NOTHING;
