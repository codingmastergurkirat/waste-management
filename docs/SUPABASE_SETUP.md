# Supabase Setup Guide

This guide walks you through setting up a Supabase backend for the **Smart Waste Management** application.

---

## 1. Create a Supabase Project

1. Visit [supabase.com](https://supabase.com) and sign in or create a free account.
2. Click **New project**.
3. Choose an organization, enter a name (e.g. `smart-waste-management`), choose a database password, and select the region nearest to you.
4. Click **Create new project** and wait ~2 minutes for the database to provision.

---

## 2. Obtain API Credentials

1. In your project dashboard, navigate to **Project Settings** (gear icon in the sidebar) > **API**.
2. Copy the following values:
   - **Project URL**: e.g., `https://xyzcompany.supabase.co`
   - **anon / public key**: The public anonymous key.
3. In your local project root, create a file named `.env.local` (or copy `.env.example`):

```bash
cp .env.example .env.local
```

4. Paste your credentials into `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

---

## 3. Execute Database Schema and Policies

1. Go to the **SQL Editor** tab in your Supabase dashboard (icon `>_` on the left sidebar).
2. Click **New query**.
3. Open and copy the entire contents of [`supabase/schema.sql`](file:///home/gurkirat-singh/myprojects/waste-manage/supabase/schema.sql).
4. Paste it into the SQL editor and click **Run**.
   - This creates the `profiles` table, the `complaints` table, indexes, and automated triggers.
5. Click **New query** again.
6. Open and copy the entire contents of [`supabase/policies.sql`](file:///home/gurkirat-singh/myprojects/waste-manage/supabase/policies.sql).
7. Paste it into the SQL editor and click **Run**.
   - This enables Row Level Security (RLS) on both tables, sets up user access controls, and configures the `complaint-images` storage bucket.

---

## 4. Verify Image Storage Bucket

1. Go to **Storage** in the left sidebar.
2. You should see a bucket named `complaint-images`.
3. If the bucket was not created automatically by `policies.sql`:
   - Click **New bucket**.
   - Bucket Name: `complaint-images`.
   - Set **Public bucket** to **ON**.
   - File size limit: `5MB` (`5242880` bytes).
   - Allowed MIME types: `image/jpeg, image/png, image/webp`.
   - Click **Save bucket**.

---

## 5. Enable Supabase Realtime

The `supabase/schema.sql` script includes:
```sql
ALTER PUBLICATION supabase_realtime ADD TABLE public.complaints;
```

To verify:
1. In the Supabase dashboard, go to **Database** > **Publications**.
2. Select `supabase_realtime`.
3. Confirm that the `complaints` table has Realtime enabled (the toggle next to `complaints` is checked).

---

## 6. Configure Authentication Settings

1. In the Supabase dashboard, go to **Authentication** > **URL Configuration**.
2. Set **Site URL** to:
   - Local development: `http://localhost:3000`
   - Production: `https://your-app-name.vercel.app`
3. Under **Redirect URLs**, add:
   - `http://localhost:3000/**`
   - `https://your-app-name.vercel.app/**`
4. (Optional for development convenience): Under **Authentication** > **Providers** > **Email**, you can toggle **Confirm email** off during initial local testing if you want users to log in immediately without verifying their email address.

---

## 7. (Optional) Run Seed Data

After registering your first citizen account in the app, you can populate demo complaints:
1. Open the **SQL Editor** in Supabase.
2. Paste the contents of [`supabase/seed.sql`](file:///home/gurkirat-singh/myprojects/waste-manage/supabase/seed.sql).
3. Click **Run**.
