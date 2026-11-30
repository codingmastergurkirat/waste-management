# Field Worker Operations Guide

This document describes how municipal field personnel use the **Smart Waste Management** platform to receive task assignments and submit completion verifications.

---

## 1. Obtaining Worker Credentials

Field personnel **cannot self-register** on the public website. Accounts are provisioned exclusively by municipal operations supervisors:

1. The administrator navigates to **Admin Operations** &rarr; **Manage Field Workers** (`/admin/workers`).
2. The administrator enters the worker's full name, email, and password.
3. The platform generates their credentials and provisions their account in Clerk.
4. The administrator provides the email and password to the worker.

---

## 2. Signing In

1. Open the website and click **Log In** (`/login`).
2. Enter the provided email and password.
3. Upon authentication, the system automatically redirects you to the **Worker Operations Dashboard** (`/worker`).

---

## 3. Reviewing Assigned Tasks

On your dashboard (`/worker`), you will see:
- **Total Assigned Tasks**: Cumulative count of tasks dispatched to you.
- **In Progress**: Active cleanup assignments requiring your action.
- **Completed & Verified**: Tasks you have fulfilled with uploaded photo evidence.

You can filter tasks using the quick status tabs:
- **All**
- **In Progress**
- **Completed**

---

## 4. Site Inspection & Cleanup Execution

Click on any task card or click **Action Task** to open the task details (`/worker/tasks/[id]`):
- **Location & GPS**: Specific street, landmark, and device GPS coordinates. You can click **Open in Maps** to open Google Maps navigation directly to the site.
- **Citizen Report & Photo**: Review the waste type, description, and attached photo from the citizen.
- **Supervisor Instructions**: Read any special equipment or dispatch notes provided by the municipal administrator.

---

## 5. Submitting Cleanup Verification

Once physical collection and sanitization of the site is complete:
1. Under **Task Completion & Photo Verification**, click to upload a clear photo of the cleaned area.
2. (Optional) Provide completion notes (e.g., volume of waste cleared, disposal facility used).
3. Click **Mark Task Complete**.

### What Happens Next:
- The task status immediately updates to **Resolved**.
- The verification photo is stored in the `completion-images` storage bucket.
- The update reflects **in real time** on the administrator dashboard and on the citizen's complaint tracker.
