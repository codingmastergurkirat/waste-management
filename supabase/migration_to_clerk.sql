-- ==============================================================================
-- SMART WASTE MANAGEMENT - MIGRATION TO CLERK AUTH & SUPABASE DATABASE
-- ==============================================================================
-- This script migrates your database from Supabase Auth (auth.users) to Clerk.
-- It removes the old profiles table, auth triggers, and RLS policies, and sets up:
-- 1. public.users (keyed by clerk_id) with roles: citizen, worker, admin
-- 2. public.complaints (supports assigned worker, lat/lng, completion photo)
-- 3. public.task_assignments (tracks worker assignment history)
-- 4. Storage buckets for complaints and completion images
-- ==============================================================================

-- 1. Drop existing tables if re-initializing or migrating (CASCADE drops dependent policies and FKs)
DROP TABLE IF EXISTS public.task_assignments CASCADE;
DROP TABLE IF EXISTS public.complaints CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- 2. Drop existing auth triggers and functions with CASCADE to prevent dependency errors
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;
DROP FUNCTION IF EXISTS public.is_admin() CASCADE;

-- 3. Create public.users table (managed via Clerk Auth)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_id TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'citizen' CHECK (role IN ('citizen', 'worker', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Index for fast user lookup by Clerk ID and email
CREATE INDEX IF NOT EXISTS idx_users_clerk_id ON public.users(clerk_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);

-- 4. Create public.complaints table
CREATE TABLE IF NOT EXISTS public.complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  waste_type TEXT NOT NULL CHECK (
    waste_type IN (
      'Household Waste',
      'Plastic Waste',
      'Organic Waste',
      'Construction Waste',
      'Hazardous Waste',
      'Other'
    )
  ),
  location TEXT NOT NULL,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  image_url TEXT,
  status TEXT NOT NULL DEFAULT 'Submitted' CHECK (
    status IN ('Submitted', 'In Progress', 'Resolved', 'Rejected')
  ),
  assigned_worker_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  admin_remarks TEXT,
  completion_image_url TEXT,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Indexes for complaints queries & filtering
CREATE INDEX IF NOT EXISTS idx_complaints_user_id ON public.complaints(user_id);
CREATE INDEX IF NOT EXISTS idx_complaints_assigned_worker_id ON public.complaints(assigned_worker_id);
CREATE INDEX IF NOT EXISTS idx_complaints_status ON public.complaints(status);
CREATE INDEX IF NOT EXISTS idx_complaints_waste_type ON public.complaints(waste_type);
CREATE INDEX IF NOT EXISTS idx_complaints_created_at ON public.complaints(created_at DESC);

-- 5. Create task_assignments table (records history of worker assignments)
CREATE TABLE IF NOT EXISTS public.task_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id UUID NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  worker_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  notes TEXT
);

CREATE INDEX IF NOT EXISTS idx_task_assignments_complaint_id ON public.task_assignments(complaint_id);
CREATE INDEX IF NOT EXISTS idx_task_assignments_worker_id ON public.task_assignments(worker_id);

-- 6. Trigger to maintain updated_at on complaints
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_complaints_updated_at ON public.complaints;
CREATE TRIGGER set_complaints_updated_at
  BEFORE UPDATE ON public.complaints
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- 7. Disable Row Level Security (RLS) on tables since authentication is handled by Clerk
-- and server-side operations use the Supabase Service Role key.
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_assignments DISABLE ROW LEVEL SECURITY;

-- 8. Enable Realtime on complaints table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'complaints'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.complaints;
  END IF;
END $$;

-- 9. Storage Buckets (complaint-images and completion-images)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'complaint-images',
    'complaint-images',
    true,
    5242880, -- 5 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'completion-images',
    'completion-images',
    true,
    5242880, -- 5 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  )
ON CONFLICT (id) DO UPDATE
SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- Storage Policies: allow public viewing and uploads
DROP POLICY IF EXISTS "Public can view complaint images" ON storage.objects;
CREATE POLICY "Public can view complaint images"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id IN ('complaint-images', 'completion-images'));

DROP POLICY IF EXISTS "Anyone can upload complaint images" ON storage.objects;
CREATE POLICY "Anyone can upload complaint images"
  ON storage.objects FOR INSERT TO public
  WITH CHECK (bucket_id IN ('complaint-images', 'completion-images'));

DROP POLICY IF EXISTS "Anyone can update complaint images" ON storage.objects;
CREATE POLICY "Anyone can update complaint images"
  ON storage.objects FOR UPDATE TO public
  USING (bucket_id IN ('complaint-images', 'completion-images'));
