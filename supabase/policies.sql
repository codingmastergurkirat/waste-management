-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;

-- Helper function to check if current user is an admin without infinite recursion
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ------------------------------------------------------------------------------
-- 1. PROFILES POLICIES
-- ------------------------------------------------------------------------------

-- Allow users to view their own profile, or admins to view all profiles
DROP POLICY IF EXISTS "Users can read own profile or admins can read all" ON public.profiles;
CREATE POLICY "Users can read own profile or admins can read all"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = id OR public.is_admin()
  );

-- Allow users to update their own full_name (preventing role escalation)
DROP POLICY IF EXISTS "Users can update own profile name" ON public.profiles;
CREATE POLICY "Users can update own profile name"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id AND role = (SELECT role FROM public.profiles WHERE id = auth.uid())
  );

-- ------------------------------------------------------------------------------
-- 2. COMPLAINTS POLICIES
-- ------------------------------------------------------------------------------

-- Citizens can view only their own complaints; Admins can view all complaints
DROP POLICY IF EXISTS "Citizens view own complaints or admins view all" ON public.complaints;
CREATE POLICY "Citizens view own complaints or admins view all"
  ON public.complaints
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id OR public.is_admin()
  );

-- Citizens can insert their own complaints
DROP POLICY IF EXISTS "Citizens can insert own complaints" ON public.complaints;
CREATE POLICY "Citizens can insert own complaints"
  ON public.complaints
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
  );

-- Only Admins can update complaints (status & admin_remarks)
DROP POLICY IF EXISTS "Admins can update complaints" ON public.complaints;
CREATE POLICY "Admins can update complaints"
  ON public.complaints
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ------------------------------------------------------------------------------
-- 3. STORAGE BUCKET & POLICIES (complaint-images)
-- ------------------------------------------------------------------------------

-- Ensure the complaint-images bucket exists and is public
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'complaint-images',
  'complaint-images',
  true,
  5242880, -- 5 MB in bytes
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- Storage Policy: Allow authenticated users to upload complaint images
DROP POLICY IF EXISTS "Authenticated users can upload complaint images" ON storage.objects;
CREATE POLICY "Authenticated users can upload complaint images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'complaint-images');

-- Storage Policy: Allow public read access to complaint images
DROP POLICY IF EXISTS "Anyone can view complaint images" ON storage.objects;
CREATE POLICY "Anyone can view complaint images"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'complaint-images');
