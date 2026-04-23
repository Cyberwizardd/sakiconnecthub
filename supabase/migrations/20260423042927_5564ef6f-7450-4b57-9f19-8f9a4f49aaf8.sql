
-- Add new columns to verifications
ALTER TABLE public.verifications
  ADD COLUMN IF NOT EXISTS surname TEXT,
  ADD COLUMN IF NOT EXISTS given_name TEXT,
  ADD COLUMN IF NOT EXISTS dob DATE,
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS office_address TEXT,
  ADD COLUMN IF NOT EXISTS passport_photo_url TEXT,
  ADD COLUMN IF NOT EXISTS selfie_url TEXT,
  ADD COLUMN IF NOT EXISTS rejection_count INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS banned_until TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS permanently_banned BOOLEAN NOT NULL DEFAULT false;

-- Add verified flag to profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS verified BOOLEAN NOT NULL DEFAULT false;

-- Allow users to update their own pending verification (to retry)
DROP POLICY IF EXISTS "Users update own verification" ON public.verifications;
CREATE POLICY "Users update own verification"
ON public.verifications
FOR UPDATE
USING (auth.uid() = user_id AND permanently_banned = false);

-- Email blocklist for permanently banned emails
CREATE TABLE IF NOT EXISTS public.email_blocklist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.email_blocklist ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage email blocklist"
ON public.email_blocklist
FOR ALL
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Block signups from blocklisted emails (and skip default profile/role insertion for them)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.email_blocklist WHERE lower(email) = lower(NEW.email)) THEN
    RAISE EXCEPTION 'This email address is permanently banned from registering.';
  END IF;

  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)));
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user');
  RETURN NEW;
END;
$$;
