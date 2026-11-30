# Smart Waste Management

A clean, modern, fully responsive municipal civic operations web application built with **Next.js 14+ (App Router)**, **TypeScript**, **Tailwind CSS**, **Clerk Authentication**, and **Supabase Database & Storage**.

This application coordinates three distinct municipal user roles:
1. **Citizens**: Report unattended waste with automatic GPS geolocation and track cleanups in real time.
2. **Municipal Administrators**: Moderate reports, provision field worker accounts, and dispatch assignments.
3. **Field Workers**: Receive assigned tasks, navigate to problem sites, and submit verified cleanup photos to resolve complaints.

---

## Features

### Citizen Operations Portal
- **Account Registration & Authentication**: Powered by Clerk with seamless sign-up and sign-in.
- **Citizen Dashboard**: Live metrics of submitted, pending, in-progress, and resolved waste reports.
- **Submit Waste Complaints**:
  - **Automatic GPS Location**: Browser automatically detects device GPS coordinates and reverse-geocodes to the street address, with seamless fallback to manual entry if location access is unavailable.
  - Categorization: Household, Plastic, Organic, Construction, Hazardous, and Other.
  - Optional photo attachment with live preview and validation (max 5 MB, JPG/PNG/WebP) stored in Supabase Storage.
  - Confirmation modal before submission to avoid accidental duplicates.
- **Real-Time Progress Tracking**:
  - Live complaint status updates (Submitted, In Progress, Resolved, Rejected) powered by Supabase Realtime without requiring manual page reloads.
  - Inspect administrator dispatch remarks and worker cleanup verification photos.

### Administrator Portal
- **Admin Dashboard**: Comprehensive city-wide statistics and active complaint metrics.
- **Worker Management (`/admin/workers`)**:
  - Create and provision field worker accounts directly from the dashboard.
  - Worker accounts are created in Clerk with the `worker` role; workers cannot register themselves.
- **Complaint Dispatch & Moderation**:
  - Filter complaints by status, waste category, and street name.
  - Assign complaints to available field workers.
  - Transition statuses and supply official operational notes.
  - Review worker cleanup verification photos.

### Field Worker Portal (`/worker`)
- **Worker Dashboard**: Review assigned cleanup tasks with active status filter tabs.
- **Task Inspection (`/worker/tasks/[id]`)**:
  - Inspect citizen description, waste category, and attached photo.
  - View site street address and GPS coordinates with direct Google Maps navigation links.
- **Photo Verification & Task Completion**:
  - Upload a site cleanup photo to prove the waste was cleared.
  - Provide optional notes regarding volume cleared or disposal facility used.
  - Marking complete automatically updates the status to **Resolved** across the citizen and admin portals.

### Visual Identity & Accessibility
- **Design System**: Professional **Dark Green** civic palette with crisp surfaces, deep slate typography, and consistent badge accents.
- **Typography**: Clean **Inter** typography loaded and applied across all interfaces.
- **Micro-Interactions**: Scalable button hover transitions and smooth page scrolling.
- **Zero Notification Bloat**: Inline feedback alerts and confirmation modals rather than intrusive notification toasts.

---

## Technology Stack

- **Frontend Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Typography**: Inter (Google Fonts)
- **Authentication**: Clerk (`@clerk/nextjs`)
- **Backend & Database**: Supabase PostgreSQL
- **File Storage**: Supabase Storage (`complaint-images` and `completion-images` buckets)
- **Realtime**: Supabase Realtime WebSocket subscriptions
- **Form Handling**: React Hook Form with Zod validation
- **Icons**: Lucide React
- **Deployment**: Vercel

---

## Setup & Documentation Guides

- [Clerk Setup Guide](docs/CLERK_SETUP.md): Step-by-step instructions for Clerk configuration and manual administrator creation.
- [Field Worker Operations Guide](docs/WORKER_GUIDE.md): Instructions for field worker login, task execution, and verification upload.
- [Supabase Setup Guide](docs/SUPABASE_SETUP.md): Database schema migration, storage buckets, and API credentials.
- [Administrator Operations Guide](docs/ADMIN_SETUP.md): How administrators provision workers and dispatch tasks.
