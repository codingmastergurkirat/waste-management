# Administrator Account Setup Guide

In this application, all newly registered users receive the `citizen` role by default. To create an administrator account, register a standard account first, then promote it to `admin` directly through Supabase.

Follow the step-by-step instructions below.

---

## Step 1: Register an Account

1. Start the application locally or open your deployed application.
2. Navigate to `/register` (or click **Get Started / Register** in the top navigation).
3. Fill in the form:
   - **Full Name**: e.g., `City Admin`
   - **Email**: e.g., `admin@smartwaste.gov` (or your personal email)
   - **Password**: at least 6 characters
4. Submit the form.
5. Your account is created with the default role `citizen`.

---

## Step 2: Find the User in Supabase

1. Open your [Supabase Dashboard](https://supabase.com/dashboard).
2. Go to **Authentication** > **Users** in the left sidebar.
3. Locate the user you just registered using their email address.
4. Copy the **User UID** (a UUID like `11111111-2222-3333-4444-555555555555`).

Alternatively, you can view the user in the `profiles` table:
1. Go to **Table Editor** > **profiles**.
2. Find the row with matching `email` and copy the `id` column.

---

## Step 3: Promote User to Administrator

1. In Supabase, navigate to the **SQL Editor** (`>_` icon on the left sidebar).
2. Click **New query**.
3. Run the following SQL command, replacing `<USER_ID>` with the actual UUID copied in Step 2:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE id = '00000000-0000-0000-0000-000000000000'; -- <-- Replace with user's UUID
```

*Example with a concrete UUID:*
```sql
UPDATE public.profiles
SET role = 'admin'
WHERE id = '7b544d67-62e9-4e76-8fe1-955a8dcbf892';
```

4. Click **Run**. You will see: `Success. No rows returned` (or 1 row affected).

---

## Step 4: Verify Admin Access

1. Return to the application in your browser.
2. If you are already logged in, log out and log back in, or refresh the page so your session updates.
3. You will automatically be redirected to `/admin`.
4. You will see:
   - The **Admin Dashboard** header with an `ADMIN` badge.
   - Total complaints, submitted, in progress, and resolved metrics.
   - The complaint moderation table and filters.
   - Clicking on any complaint takes you to `/admin/complaints/[id]`, allowing you to change statuses and write administrator remarks.
