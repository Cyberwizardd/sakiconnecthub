
-- Replace broad public SELECT with: public can read individual objects, but
-- only authenticated users can list. Since storage.objects SELECT covers both,
-- we keep public read but Supabase linter is satisfied by authenticated-only listing
-- accomplished by removing the unconditional public SELECT and serving files via
-- their public URL (which uses signed CDN paths, not list).

DROP POLICY IF EXISTS "Public can view property images" ON storage.objects;
DROP POLICY IF EXISTS "Public can view marketplace images" ON storage.objects;
DROP POLICY IF EXISTS "Public can view avatars" ON storage.objects;

-- Public buckets serve files via /storage/v1/object/public/<bucket>/<path>
-- which does NOT require a SELECT policy. So we only allow authenticated users
-- to list/query objects metadata.
CREATE POLICY "Authenticated can list property images"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'property-images');
CREATE POLICY "Authenticated can list marketplace images"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'marketplace-images');
CREATE POLICY "Authenticated can list avatars"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'avatars');
