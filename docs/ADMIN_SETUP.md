# Administrator Setup & Operations Guide

This guide describes how to initialize the municipal administrator account in Clerk and manage operations on the platform.

---

## 1. Initializing the Administrator Account

As requested, the single municipal administrator account is initialized manually in Clerk:

### Step 1: Create Account in Clerk Dashboard
1. Open the [Clerk Dashboard](https://dashboard.clerk.com/) &rarr; **Users**.
2. Click **Create User**.
3. Enter the administrator's email and password.
4. Open the created user's detail page.
5. In the **Metadata** section, under **Public metadata**, enter:
```json
{
  "role": "admin"
}
```
6. Click **Save**.

### Step 2: Sign In
1. Navigate to `/login` on your application.
2. Sign in with the administrator credentials.
3. The platform detects the `admin` role and routes directly to the **Admin Dashboard** (`/admin`).

---

## 2. Managing Field Workers

Field personnel accounts are created exclusively by the administrator:

1. In the top navigation bar, click **Manage Workers** (or visit `/admin/workers`).
2. Click **Create Worker Account**.
3. Enter the worker's name, email, and password.
4. The system provisions the account in Clerk with `role: "worker"` and registers them in the database.
5. Copy the generated credentials and distribute them to the worker.

---

## 3. Reviewing Complaints & Assigning Workers

1. Navigate to `/admin`.
2. Inspect incoming citizen complaints by status, category, or keyword search.
3. Click **View** on any complaint to open the management portal.
4. In the **Assign Field Worker** dropdown, select an available field worker.
5. (Optional) Provide dispatch remarks or special equipment instructions in the remarks textarea.
6. Click **Save Changes**.

The status automatically transitions to **In Progress**, and the task appears immediately on the assigned worker's dashboard.

---

## 4. Inspecting Cleanup Verification

Once the worker fulfills the task and uploads proof:
1. The status updates in real time to **Resolved**.
2. Open the complaint in the Admin Portal to inspect the worker's uploaded cleanup photo and completion notes.
