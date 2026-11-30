# Supabase Database & Storage Setup Guide

In this architecture, **Clerk** handles authentication and user identity, while **Supabase** is utilized strictly for its high-performance **PostgreSQL database, Realtime subscriptions, and object storage**.

---

## 1. Create a Supabase Project

1. Visit [supabase.com](https://supabase.com) and sign in or create a free account.
2. Click **New project**.
3. Choose an organization, enter a name (e.g. `smart-waste-management`), choose a database password, and select your nearest region.
4. Click **Create new project** and wait ~2 minutes for the database to provision.

---

## 2. Obtain API Credentials

1. In your project dashboard, navigate to **Project Settings** (gear icon) &rarr; **API**.
2. Copy the following three values:
   - **Project URL**: e.g., `https://your-project.supabase.co`
   - **anon / public key**: The public anonymous key.
   - **service_role key**: The secret service role key (click "Reveal").
3. In your local project root, update `.env.local`:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

> **Why the Service Role Key?**
> Because Clerk handles authentication, server-side database operations use the Supabase Service Role key to execute queries cleanly without RLS conflicts.

---

## 3. Execute Migration SQL

1. Go to the **SQL Editor** tab in your Supabase dashboard (`>_` in the left sidebar).
2. Click **New query**.
3. Open and copy the entire contents of [`supabase/migration_to_clerk.sql`](file:///home/gurkirat-singh/myprojects/waste-manage/supabase/migration_to_clerk.sql).
4. Paste it into the SQL editor and click **Run**.

This script will:
- Drop legacy Supabase Auth triggers and the old `profiles` table.
- Create the updated `public.users` table (mapped to Clerk IDs with roles: `citizen`, `worker`, `admin`).
- Create `public.complaints` with support for assigned workers, GPS coordinates, and completion verification photos.
- Create `public.task_assignments` for tracking dispatch history.
- Provision both `complaint-images` and `completion-images` storage buckets with public access.
- Enable Supabase Realtime on `public.complaints`.

---

## 4. Verify Image Storage Buckets

1. In the Supabase left sidebar, click **Storage**.
2. Verify that two buckets exist:
   - **`complaint-images`** (citizen upload of waste)
   - **`completion-images`** (field worker verification photos)
3. Both buckets should be marked **Public**.

---

## 5. Verify Supabase Realtime

1. In the Supabase dashboard, go to **Database** &rarr; **Publications**.
2. Select `supabase_realtime`.
3. Confirm that the `complaints` table is enabled for realtime replication.
