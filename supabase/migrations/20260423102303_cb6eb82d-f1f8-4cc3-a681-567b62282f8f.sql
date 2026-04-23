CREATE POLICY "Anyone can view agent roles"
ON public.user_roles
FOR SELECT
USING (role = 'agent');