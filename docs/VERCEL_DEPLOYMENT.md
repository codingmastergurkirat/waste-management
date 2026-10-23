# Vercel Deployment Guide

Deploying the **Smart Waste Management** application to Vercel is straightforward and takes only a few minutes.

---

## 1. Prerequisites

- A [GitHub](https://github.com), [GitLab](https://gitlab.com), or [Bitbucket](https://bitbucket.org) repository containing the project code.
- A free [Vercel](https://vercel.com) account.
- A live [Supabase](https://supabase.com) project with executed schema and policies (see [`SUPABASE_SETUP.md`](file:///home/gurkirat-singh/myprojects/waste-manage/docs/SUPABASE_SETUP.md)).

---

## 2. Push Code to Git

Push your local code to your remote Git repository:

```bash
git init
git add .
git commit -m "feat: initial commit for Smart Waste Management platform"
git branch -M main
git remote add origin https://github.com/your-username/smart-waste-management.git
git push -u origin main
```

---

## 3. Import Project into Vercel

1. Log in to [Vercel](https://vercel.com).
2. From the Vercel dashboard, click **Add New...** > **Project**.
3. Locate your `smart-waste-management` repository and click **Import**.
4. In the configuration screen:
   - **Framework Preset**: Next.js (automatically detected).
   - **Root Directory**: `./` (leave default).
   - **Build Command**: `next build` (leave default).
   - **Output Directory**: `.next` (leave default).

---

## 4. Configure Environment Variables

Before clicking Deploy, expand the **Environment Variables** section and add the two required Supabase keys:

| Key | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase Project URL (e.g., `https://xyz.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase public anonymous key |

Ensure both variables are enabled for **Production**, **Preview**, and **Development** environments.

---

## 5. Deploy the Application

1. Click **Deploy**.
2. Vercel will build the Next.js application, compile TypeScript, and deploy it to a global edge network.
3. Once completed, you will receive a production URL, such as `https://smart-waste-management.vercel.app`.

---

## 6. Update Supabase Authentication Redirects

Now that you have your production URL, update Supabase so authentication redirects work seamlessly:

1. Open your [Supabase Dashboard](https://supabase.com/dashboard).
2. Go to **Authentication** > **URL Configuration**.
3. Update the **Site URL** to your Vercel deployment URL:
   ```
   https://smart-waste-management.vercel.app
   ```
4. In **Redirect URLs**, add:
   ```
   https://smart-waste-management.vercel.app/**
   ```
5. Click **Save**.

---

## 7. Post-Deployment Verification

1. Open your deployed URL (`https://your-app.vercel.app`) in your browser.
2. Verify the landing page loads cleanly with the Share Tech font and Sky Blue + Cream palette.
3. Click **Register** and register a new citizen account.
4. Verify you are automatically redirected to `/dashboard`.
5. Click **Report Waste** (`/complaints/new`) and submit a test complaint with an image.
6. Verify the complaint appears in your `/complaints` tracking page.
7. Follow [`ADMIN_SETUP.md`](file:///home/gurkirat-singh/myprojects/waste-manage/docs/ADMIN_SETUP.md) to promote an admin user, log in as admin, and update the status of the test complaint.
8. Confirm the citizen view updates in real time!
