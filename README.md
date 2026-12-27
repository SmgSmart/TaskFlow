# TaskFlow

A production-ready, security-hardened to-do list and productivity web application built for the **African Technology Forum (ATF) AI Challenge** warm-up exercise.

- **Live App:** https://taskflow-phi-rose.vercel.app/
- **Repository:** https://github.com/SmgSmart/TaskFlow

---

## 1. Project Overview

TaskFlow is a responsive multi-list task manager backed by Supabase Authentication and PostgreSQL with Row Level Security (RLS). Each user has an isolated workspace where they can organize tasks into named lists, track open and completed counts in real time, and sync changes across browsers and devices.

---

## 2. Features

- **Authentication & Session Management**
  - Email/password sign-up, log-in, and log-out via Supabase Auth.
  - HTTP-only cookie sessions maintained across page refreshes (`@supabase/ssr`).
  - Automatic redirect of unauthenticated or expired sessions to `/login`.
  - Clear validation and error feedback for empty fields, invalid credentials, and duplicate accounts.
- **Lists Management**
  - Create named lists, rename existing lists inline, and delete lists with a confirmation dialog.
  - Live open task count badges on every list in the sidebar.
- **Tasks Management**
  - Add tasks, edit task text inline, toggle completion status (open ↔ completed), and delete tasks.
  - Optional due dates on tasks with automatic overdue highlighting.
  - Visual distinction for completed tasks (strikethrough and muted styling).
  - Filter tabs (`All`, `Open`, `Done`) and a `Clear Completed` action.
- **Responsive & Accessible UI**
  - Apple-inspired Light and Dark Mode (toggleable in the sidebar, persisted in `localStorage`).
  - Fixed desktop sidebar and slide-over mobile drawer.
  - Accessible labels, keyboard shortcuts (`Enter` to save, `Escape` to cancel), and focus-managed confirmation dialogs.

---

## 3. Technology Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **Backend / Auth / Database:** Supabase (Auth + PostgreSQL + Row Level Security)
- **Hosting:** Vercel

---

## 4. Architecture and Folder Structure

```text
.
├── app/
│   ├── auth/callback/route.ts   # PKCE auth code exchange for email confirmation
│   ├── login/page.tsx           # Login page
│   ├── signup/page.tsx          # Registration page
│   ├── globals.css              # Tailwind CSS base styles
│   ├── layout.tsx               # Root layout, metadata, Inter font
│   └── page.tsx                 # Server-protected TaskFlow dashboard entry
├── components/
│   ├── AuthForm.tsx             # Reusable login/signup form with validation
│   ├── ConfirmDialog.tsx        # Accessible confirmation modal for destructive actions
│   ├── Sidebar.tsx              # Desktop sidebar & mobile drawer with list CRUD
│   ├── TaskFlowDashboard.tsx    # Client state coordinator for lists & tasks
│   ├── TaskItem.tsx             # Individual task row with inline edit & toggle
│   └── TaskPanel.tsx            # Active list header, filters, add-task form, list view
├── lib/
│   ├── db/
│   │   ├── lists.ts             # List CRUD queries & auth-error detection
│   │   └── tasks.ts             # Task CRUD queries & auth-error detection
│   ├── supabase/
│   │   ├── client.ts            # Browser Supabase client
│   │   ├── middleware.ts        # Session refresh & route protection helper
│   │   └── server.ts            # Server Component / Route Handler Supabase client
│   ├── types/database.ts        # TypeScript interfaces for lists, tasks, filters
│   └── validation.ts            # Shared input validation & length constraints
├── public/
│   └── favicon.svg              # TaskFlow brand icon
├── supabase/migrations/
│   └── 001_initial_schema.sql   # Tables, constraints, indexes, triggers, and RLS policies
├── middleware.ts                # Next.js middleware invoking updateSession
├── .env.example                 # Required environment variable placeholders
├── .gitignore                   # Excludes .env*, node_modules, .next, .vercel
└── package.json
```

---

## 5. Prerequisites

- **Node.js** 18.18+ (recommended: Node 20 or 22 LTS)
- **npm** 9+
- A **Supabase** project (free tier works)
- A **Vercel** account (for public deployment)

---

## 6. Local Installation

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd ATF

# 2. Install dependencies
npm install

# 3. Create your local environment file
cp .env.example .env.local
```

Fill in `.env.local` with your Supabase project credentials (see Section 8).

---

## 7. Supabase Configuration

1. Create a new project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Go to **Authentication → URL Configuration**:
   - **Site URL:** `http://localhost:3000` (update to your production Vercel URL after deploying).
   - **Redirect URLs:** Add both:
     - `http://localhost:3000/auth/callback`
     - `https://<your-vercel-domain>.vercel.app/auth/callback`
3. *(Optional for judge convenience)* In **Authentication → Providers → Email**, you can disable **Confirm email** if you want newly registered accounts to sign in immediately without clicking an email link.

---

## 8. Environment Variables

Copy `.env.example` to `.env.local` and set:

| Variable | Description | Public/Secret |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL (`Project Settings → API`) | Public |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase `anon` public key (`Project Settings → API`) | Public |
| `NEXT_PUBLIC_SITE_URL` | Base URL used for auth redirects (`http://localhost:3000` locally, `https://your-app.vercel.app` in production) | Public |

> **Security Note:** Never add `SUPABASE_SERVICE_ROLE_KEY` to `.env.local` for browser usage or prefix it with `NEXT_PUBLIC_`. This application uses only the `anon` key and enforces all authorization via PostgreSQL Row Level Security.

---

## 9. Database Migration Instructions

Run the SQL migrations in `supabase/migrations/001_initial_schema.sql` and `supabase/migrations/002_add_due_date.sql`:

### Option A: Supabase Dashboard SQL Editor
1. Open your Supabase project → **SQL Editor** → **New query**.
2. Paste the contents of `supabase/migrations/001_initial_schema.sql` and click **Run**.
3. Paste the contents of `supabase/migrations/002_add_due_date.sql` and click **Run**.

### Option B: Automatic Migrations via GitHub Actions (Recommended)
This repository includes [`.github/workflows/migrate.yml`](.github/workflows/migrate.yml), which automatically runs `supabase db push` whenever you push changes in `supabase/migrations/**` to `main` or `master`.

To enable it once:
1. In your GitHub repo, go to **Settings → Secrets and variables → Actions**.
2. Add these repository secrets:
   - `SUPABASE_ACCESS_TOKEN` (from Supabase Account → Access Tokens)
   - `SUPABASE_PROJECT_REF` (your project ID from Supabase Project Settings → General)
   - `SUPABASE_DB_PASSWORD` (your database password)

### Option C: Supabase CLI (Local)
```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

This creates:
- `public.lists` (`id`, `user_id`, `name`, `created_at`, `updated_at`)
- `public.tasks` (`id`, `list_id`, `text`, `completed`, `created_at`, `updated_at`)
- Foreign keys with `ON DELETE CASCADE`
- Check constraints for non-empty trimmed strings and max lengths
- Indexes on `lists(user_id)`, `tasks(list_id)`, and `tasks(list_id, completed)`
- `updated_at` triggers on both tables
- Strict RLS policies for `SELECT`, `INSERT`, `UPDATE`, and `DELETE`

---

## 10. How to Start the App

```bash
# Development server
npm run dev

# Type-check, lint, and unit tests
npm run typecheck
npm run lint
npm test

# Production build & start locally
npm run build
npm run start
```

Open [http://localhost:3000](http://localhost:3000). Unauthenticated visitors are automatically redirected to `/login`.

---

## 11. Vercel Deployment Instructions

1. Push your repository to GitHub/GitLab/Bitbucket (verify `.env.local` is **not** tracked).
2. Import the repository in the [Vercel Dashboard](https://vercel.com/new).
3. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` set to your Vercel production URL (e.g., `https://taskflow-atf.vercel.app`)
4. Deploy the project.
5. Copy the live `https://...vercel.app` URL and add `https://<your-domain>/auth/callback` to **Supabase → Authentication → URL Configuration → Redirect URLs** and update **Site URL**.

---

## 12. Security Measures

- **Password Handling:** Delegated entirely to Supabase Auth (bcrypt/scrypt hashing); no plaintext passwords are ever stored or logged.
- **Row Level Security (RLS):** Enabled on both `public.lists` and `public.tasks`.
  - `lists` policies verify `auth.uid() = user_id`.
  - `tasks` policies verify ownership via `EXISTS (SELECT 1 FROM public.lists WHERE lists.id = tasks.list_id AND lists.user_id = auth.uid())`, including `WITH CHECK` on `UPDATE` so a task cannot be moved to another user's list.
- **Server-Side Session Verification:** `middleware.ts` and `app/page.tsx` call `supabase.auth.getUser()` to cryptographically verify the JWT and refresh expired sessions.
- **Open Redirect Protection:** `/auth/callback` validates the `next` query parameter to allow only relative paths starting with `/` (and not `//`).
- **Input Validation:** Both client validation (`lib/validation.ts`) and PostgreSQL `CHECK` constraints enforce non-empty, length-bounded inputs.
- **Secret Hygiene:** `.gitignore` excludes `.env*` while keeping `.env.example` tracked.

---

## 13. Known Limitations

- **Email Confirmation Setting:** If email confirmation is enabled in Supabase Auth, new sign-ups must confirm their email before logging in unless disabled in Supabase project settings.
- **No Offline Queue:** Mutations require an active network connection to Supabase.
- **Single-User Lists:** Lists are strictly private to their owner; collaborative list sharing is out of scope for this warm-up exercise.

---

## 14. Judge Walkthrough & Test Account Procedure

### Safe Procedure to Create a Judge Test Account

Do **not** hardcode or commit credentials in the repository. Instead, create a judge account at evaluation time using one of the following safe methods:

1. **Via the App UI (Recommended):**
   - Navigate to `/signup` on the deployed app.
   - Register a temporary judge email (e.g., `judge+atf@example.com` or your own test email) and a strong password (8+ characters).
   - *(If Supabase email confirmation is enabled, confirm the email or create the user in Supabase Dashboard → Authentication → Users → Add User with "Auto Confirm User" checked.)*
2. **Seed Sample Data for the Judge Account:**
   - Sign in as the judge user.
   - Create a list named **`ATF Warm-Up Review`**.
   - Add two open tasks:
     - `Verify RLS isolation with a second account`
     - `Test mobile drawer and task editing`
   - Add one task and check it off as completed:
     - `Sign up and create initial list`

### Verification Checklist for Judges

1. **Sign Up & Sign In:** Register at `/signup`, log out from the sidebar, and log back in at `/login`.
2. **Session Persistence:** Refresh the page (`F5`) and confirm you remain signed in on `/`.
3. **Route Protection:** Open an incognito window and visit `/`; verify immediate redirect to `/login`.
4. **List CRUD:** Create a list, rename it inline, and delete a test list via the confirmation modal.
5. **Task CRUD:** Add a task, edit its text, toggle it completed (verify strikethrough and open count decrement), toggle it back to open, and delete a task.
6. **Cross-User Isolation:** Sign up a second user in another browser/incognito session and confirm neither user can see or modify the other's lists or tasks.
