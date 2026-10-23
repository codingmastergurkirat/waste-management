# Troubleshooting Guide

This guide helps you diagnose and resolve common issues encountered during setup, development, and deployment of the **Smart Waste Management** application.

---

## 1. Authentication Issues

### "Invalid login credentials"
- **Cause**: Incorrect email or password, or user has not yet registered.
- **Solution**: Confirm you registered an account via `/register`. Check **Authentication** > **Users** in your Supabase dashboard to verify the user exists.

### "Email not confirmed" or Cannot Log In Immediately
- **Cause**: Supabase email confirmation is enabled by default.
- **Solution**:
  - In your Supabase dashboard, go to **Authentication** > **Providers** > **Email**.
  - Toggle **Confirm email** to **OFF** if you want instant login without clicking an email verification link during development.

### User Redirected to Wrong Dashboard
- **Cause**: The user's role in the `profiles` table is different from intended.
- **Solution**: Check **Table Editor** > **profiles** in Supabase. Ensure `role` is set to either `'citizen'` or `'admin'`. Note that administrators are manually promoted following [`ADMIN_SETUP.md`](file:///home/gurkirat-singh/myprojects/waste-manage/docs/ADMIN_SETUP.md).

---

## 2. Environment Variables Issues

### "Supabase URL and Anon Key are missing or invalid"
- **Cause**: `.env.local` is missing or variables are misspelled.
- **Solution**:
  - Make sure the file in the project root is named `.env.local`.
  - Verify that the variable names match exactly:
    ```env
    NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
    NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
    ```
  - Restart your development server (`npm run dev`) after modifying `.env.local`.

---

## 3. Database & Row Level Security (RLS) Issues

### "new row violates row-level security policy for table 'complaints'"
- **Cause**: The user ID being inserted does not match the authenticated session's UID, or the user is not authenticated.
- **Solution**:
  - Ensure you are logged in before submitting a complaint.
  - Re-run [`supabase/policies.sql`](file:///home/gurkirat-singh/myprojects/waste-manage/supabase/policies.sql) in the Supabase SQL Editor.

### "infinite recursion detected in policy for relation 'profiles'"
- **Cause**: A policy checks `profiles` table directly inside another `profiles` policy.
- **Solution**:
  - Use the `public.is_admin()` security-definer helper defined in [`supabase/policies.sql`](file:///home/gurkirat-singh/myprojects/waste-manage/supabase/policies.sql), which bypasses recursive RLS checks when evaluating administrator status.

### Profile Not Created Upon Registration
- **Cause**: The database trigger on `auth.users` was not executed or failed.
- **Solution**:
  - Re-run section 5 of [`supabase/schema.sql`](file:///home/gurkirat-singh/myprojects/waste-manage/supabase/schema.sql) in the SQL Editor to recreate the `handle_new_user` trigger.

---

## 4. Image Upload Issues

### "File size exceeds the 5 MB limit"
- **Cause**: The uploaded image file is greater than 5 Megabytes.
- **Solution**: Select a compressed image under 5 MB. Both client-side validation and Supabase Storage bucket rules enforce this limit.

### "Unsupported file type"
- **Cause**: The file is not JPG, JPEG, PNG, or WebP.
- **Solution**: Only image formats (JPG, PNG, WebP) are allowed. Convert SVG, GIF, or PDF files to standard image formats.

### "Bucket not found" or "Storage error"
- **Cause**: The `complaint-images` storage bucket was not created in Supabase.
- **Solution**:
  - Go to **Storage** in Supabase and ensure a public bucket named `complaint-images` exists.
  - Re-run Section 3 of [`supabase/policies.sql`](file:///home/gurkirat-singh/myprojects/waste-manage/supabase/policies.sql) to set up the bucket and permissions.

---

## 5. Realtime Status Update Issues

### Status Changes on Admin Do Not Reflect on Citizen Page
- **Cause 1**: The `complaints` table is not added to the `supabase_realtime` publication.
- **Solution**: Run this in the Supabase SQL Editor:
  ```sql
  ALTER PUBLICATION supabase_realtime ADD TABLE public.complaints;
  ```
- **Cause 2**: Browser extension or network firewall blocking WebSocket connections.
  - Test opening developer console and verify WebSocket connection to `wss://...supabase.co/realtime/v1/websocket`.

---

## 6. Build & Compilation Issues

### `npm run build` fails with environment variable warnings
- **Cause**: Supabase variables are accessed at build time in static generation.
- **Solution**: In Next.js, our route handlers and pages using auth are dynamically rendered. Ensure `.env.local` exists or Vercel environment variables are properly populated.

### TypeScript / Path Alias Errors
- **Cause**: Missing `@/*` paths resolution.
- **Solution**: Ensure [`tsconfig.json`](file:///home/gurkirat-singh/myprojects/waste-manage/tsconfig.json) contains `"paths": { "@/*": ["./*"] }`.
