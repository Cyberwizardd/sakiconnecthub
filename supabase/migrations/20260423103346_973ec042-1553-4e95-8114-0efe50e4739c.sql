-- Add new marketplace categories
ALTER TYPE marketplace_category ADD VALUE IF NOT EXISTS 'furniture';
ALTER TYPE marketplace_category ADD VALUE IF NOT EXISTS 'shoe';
ALTER TYPE marketplace_category ADD VALUE IF NOT EXISTS 'cloth';
ALTER TYPE marketplace_category ADD VALUE IF NOT EXISTS 'hair';

-- Add new item condition options
ALTER TYPE item_condition ADD VALUE IF NOT EXISTS 'fairly_used';
ALTER TYPE item_condition ADD VALUE IF NOT EXISTS 'pre_order';
ALTER TYPE item_condition ADD VALUE IF NOT EXISTS 'uk_used';

-- Add video_url column to marketplace_items
ALTER TABLE public.marketplace_items
  ADD COLUMN IF NOT EXISTS video_url text;

-- Create public bucket for marketplace videos
INSERT INTO storage.buckets (id, name, public)
VALUES ('marketplace-videos', 'marketplace-videos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for marketplace-videos
CREATE POLICY "Marketplace videos publicly viewable"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'marketplace-videos');

CREATE POLICY "Authenticated users upload own marketplace videos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'marketplace-videos'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users update own marketplace videos"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'marketplace-videos'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users delete own marketplace videos"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'marketplace-videos'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Ensure marketplace-images has upload policies for authenticated users
DO $$ BEGIN
  CREATE POLICY "Marketplace images publicly viewable"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'marketplace-images');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Authenticated users upload own marketplace images"
    ON storage.objects FOR INSERT
    WITH CHECK (
      bucket_id = 'marketplace-images'
      AND auth.uid()::text = (storage.foldername(name))[1]
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Users update own marketplace images"
    ON storage.objects FOR UPDATE
    USING (
      bucket_id = 'marketplace-images'
      AND auth.uid()::text = (storage.foldername(name))[1]
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Users delete own marketplace images"
    ON storage.objects FOR DELETE
    USING (
      bucket_id = 'marketplace-images'
      AND auth.uid()::text = (storage.foldername(name))[1]
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;