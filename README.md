# Smart Waste Management

A clean, modern, fully responsive web application built with **Next.js 14+ (App Router)**, **TypeScript**, **Tailwind CSS**, and **Supabase**.

Developed as a college project, this application provides an intuitive platform where citizens can report waste-related issues and track resolution progress in real time, while municipal administrators can review, filter, update complaint statuses, and provide remarks.

---

## Features

### 🏛️ Citizen Features
- **Account Registration & Authentication**: Clean email/password sign-up and login powered by Supabase Auth.
- **Citizen Dashboard**: Real-time overview of submitted, pending, in-progress, and resolved waste reports.
- **Submit Waste Complaints**:
  - Categorization: *Household*, *Plastic*, *Organic*, *Construction*, *Hazardous*, and *Other*.
  - Text location entry (address/landmark).
  - Optional photo attachment with live preview and validation (max 5 MB, JPG/PNG/WebP) stored in Supabase Storage.
  - Confirmation modal before submission to avoid accidental duplicates.
- **Real-Time Progress Tracking**:
  - Live complaint status updates (*Submitted*, *In Progress*, *Resolved*, *Rejected*) powered by Supabase Realtime without requiring manual page reloads.
  - View administrator remarks and resolution timelines.

### 🛡️ Administrator Features
- **Admin Dashboard**: Comprehensive statistics and active complaint metrics.
- **Complaint Moderation**:
  - Filter complaints by status and waste category.
  - Responsive desktop table and mobile stacked card views.
- **Status & Remarks Management**:
  - Change complaint status (`Submitted`, `In Progress`, `Resolved`, `Rejected`).
  - Add or update official administrator remarks.

### 🎨 Visual Identity & Accessibility
- **Design System**: Tailored **Sky Blue + Beige/Cream** palette reflecting environmental sustainability and clean urban infrastructure.
- **Typography**: Google Font **Share Tech** consistently applied across headings, navigation, cards, tables, and buttons.
- **Mobile-First Responsive Layout**: Smooth adaptability from 320px mobile displays up to ultra-wide desktop monitors.
- **Zero Notification Bloat**: Inline feedback banners, form-level alerts, and dedicated confirmation modals rather than intrusive notification toasts or third-party services.

---

## Technology Stack

- **Frontend Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Typography**: Share Tech (`next/font/google`)
- **Backend & Database**: Supabase PostgreSQL
- **Authentication**: Supabase Auth (SSR Cookie-based sessions)
- **File Storage**: Supabase Storage (`complaint-images` bucket)
- **Realtime**: Supabase Realtime WebSocket subscriptions
- **Form Handling**: React Hook Form with Zod validation
- **Icons**: Lucide React
- **Deployment**: Vercel

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org) (v18.17+ or v20+)
- `npm` (v9+)
- A [Supabase](https://supabase.com) account

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/your-username/smart-waste-management.git
cd smart-waste-management
npm install
```

### 2. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env.local
```

Open `.env.local` and add your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Setup Supabase Database & Storage

Follow the step-by-step instructions in [`docs/SUPABASE_SETUP.md`](docs/SUPABASE_SETUP.md) to execute:
1. `supabase/schema.sql` (Tables, Triggers, Realtime)
2. `supabase/policies.sql` (Row Level Security & Storage permissions)

### 4. Run the Local Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Creating an Administrator Account

New users receive the `citizen` role by default. To set up an administrator account, register normally and promote the user via SQL:

See [`docs/ADMIN_SETUP.md`](docs/ADMIN_SETUP.md) for full instructions.

---

## Deployment

Deploy directly to **Vercel** with one click. Follow the comprehensive instructions in [`docs/VERCEL_DEPLOYMENT.md`](docs/VERCEL_DEPLOYMENT.md).

```bash
# Build locally to test
npm run build
```

---

## Project Documentation

- [Supabase Setup Guide](docs/SUPABASE_SETUP.md)
- [Admin Setup Guide](docs/ADMIN_SETUP.md)
- [Vercel Deployment Guide](docs/VERCEL_DEPLOYMENT.md)
- [Troubleshooting Guide](docs/TROUBLESHOOTING.md)

---

## License

MIT License. Designed and developed as an academic project.
