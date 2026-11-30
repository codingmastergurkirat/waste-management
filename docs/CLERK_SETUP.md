# Clerk Authentication Setup Guide

This guide details how to configure **Clerk** for authentication in the **Smart Waste Management** application, while maintaining **Supabase** exclusively for database and image storage.

---

## 1. Create a Clerk Project

1. Navigate to the [Clerk Dashboard](https://dashboard.clerk.com/) and click **Add application**.
2. Name your application (e.g. `Smart Waste Management`).
3. Select your desired sign-in methods:
   - **Email / Password** (Recommended & Required for field workers)
   - **Google** (Optional for citizens)
4. Click **Create Application**.

---

## 2. Retrieve Environment Variables

1. In the Clerk Dashboard, navigate to **API Keys**.
2. Copy the **Publishable key** and **Secret key**.
3. Open or create `.env.local` in your project root and paste the values:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Clerk Route Handlers
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/login
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/register
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# Optional Webhook Secret
CLERK_WEBHOOK_SECRET=whsec_...
```

---

## 3. Create the Administrator Account Manually in Clerk

As specified in the system design, there is only **one administrator account**, which is created directly in Clerk:

1. In your Clerk Dashboard, go to **Users**.
2. Click **Create User**.
3. Enter your administrator details (e.g. `admin@cityoperations.local` with a strong password).
4. After creating the user, click on the newly created user in the list to open their profile.
5. Scroll down to **Metadata** &rarr; **Public metadata**.
6. Click **Edit** and set the role to `admin`:

```json
{
  "role": "admin"
}
```

7. Click **Save**.
8. Sign in through the `/login` page with this account. The application will automatically detect the `admin` role and redirect you to the **Admin Dashboard** (`/admin`).

> **Direct SQL Alternative:**
> If you know the Clerk user ID (e.g., `user_2...`), you can also register the admin directly in Supabase SQL Editor:
> ```sql
> INSERT INTO public.users (clerk_id, full_name, email, role)
> VALUES ('user_2...', 'Municipal Administrator', 'admin@cityoperations.local', 'admin')
> ON CONFLICT (clerk_id) DO UPDATE SET role = 'admin';
> ```

---

## 4. How Other Roles Are Provisioned

- **Citizens:** Can register freely via the public **Register** button (`/register`). They are assigned the `citizen` role by default.
- **Field Workers:** Cannot create their own accounts. The administrator provisions them through the **Admin Portal** &rarr; **Manage Field Workers** (`/admin/workers`). The admin dashboard generates their login credentials, which are registered in Clerk with the `worker` role.

---

## 5. (Optional) Configure Webhook Sync

In production, you can configure Clerk webhooks so user creations, profile updates, and deletions synchronize instantly:

1. In Clerk Dashboard, go to **Webhooks** &rarr; **Add Endpoint**.
2. Endpoint URL: `https://your-domain.vercel.app/api/clerk/webhook`
3. Subscribe to the following events:
   - `user.created`
   - `user.updated`
   - `user.deleted`
4. Copy the **Signing Secret** and set it in your environment as `CLERK_WEBHOOK_SECRET`.
