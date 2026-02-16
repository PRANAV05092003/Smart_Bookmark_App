# Smart Bookmark App

Smart Bookmark App is a modern, full‑stack web application for saving, organizing, and accessing your favorite links from anywhere. It uses Next.js 14 App Router, Supabase (Auth + Postgres + Realtime), Tailwind CSS, and TypeScript, and is designed to be production‑ready on Vercel.

---

## Features

- **Google OAuth authentication** (no passwords to manage)
- **Per‑user bookmarks**
  - Add bookmarks with title + URL
  - View only your own bookmarks
  - Delete your own bookmarks
- **Realtime updates**
  - Open two tabs; adding or deleting a bookmark in one tab is reflected instantly in the other via Supabase Realtime
- **Secure data access**
  - Supabase Row Level Security (RLS) so each user can only access their own bookmarks
- **Modern UI**
  - Minimal, responsive dashboard built with Tailwind CSS
  - Add‑bookmark form at the top, list below with per‑item delete
- **Vercel‑friendly**
  - App Router only, no legacy Pages Router
  - Middleware‑based route protection

---

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **UI**: React 18, Tailwind CSS
- **Backend / BaaS**: Supabase
  - Auth (Google OAuth)
  - Postgres database
  - Realtime (Postgres change feeds)
- **Deployment**: Vercel

---

## Architecture Overview

- **Frontend**
  - Next.js 14 App Router in the `app/` directory
  - Server components used for initial data fetching and session checks
  - Client components for interactive parts (forms, realtime subscriptions)
  - Tailwind CSS for styling
- **Authentication**
  - Supabase Auth with Google as the only provider
  - `@supabase/auth-helpers-nextjs` for:
    - `createServerComponentClient` / `createServerSupabaseClient` (server components)
    - `createClientComponentClient` (client components)
    - `createMiddlewareClient` (middleware)
- **Authorization**
  - Supabase Row Level Security policies ensure each user only accesses their own bookmarks
  - Next.js `middleware.ts` enforces:
    - Redirect unauthenticated users to `/login`
    - Redirect authenticated users away from `/login` and `/auth/callback` to `/`
- **Data**
  - Single `bookmarks` table in Supabase for user bookmarks
  - Server components fetch initial data; client components subscribe to realtime changes

---

## Supabase Setup Instructions

1. **Create a Supabase project**
   - Go to `https://supabase.com/` and create a new project.
   - Note the **Project URL** and **anon public key** from **Settings → API**.

2. **Enable UUID extension (if not already)**

   ```sql
   create extension if not exists "uuid-ossp";
   ```

3. **Create the `bookmarks` table**

   ```sql
   create table if not exists public.bookmarks (
     id uuid primary key default uuid_generate_v4(),
     user_id uuid not null references auth.users (id) on delete cascade,
     title text not null,
     url text not null,
     created_at timestamp with time zone not null default now()
   );
   ```

4. **Enable Row Level Security (RLS)**

   ```sql
   alter table public.bookmarks enable row level security;
   ```

5. **Add RLS policies**

   ```sql
   -- Users can read only their own bookmarks
   create policy "Users can view their own bookmarks"
   on public.bookmarks
   for select
   using (auth.uid() = user_id);

   -- Users can insert bookmarks for themselves
   create policy "Users can insert their own bookmarks"
   on public.bookmarks
   for insert
   with check (auth.uid() = user_id);

   -- Users can delete their own bookmarks
   create policy "Users can delete their own bookmarks"
   on public.bookmarks
   for delete
   using (auth.uid() = user_id);
   ```

6. **Enable Realtime on the table**
   - In the Supabase dashboard:
     - Go to **Database → Replication → Realtime**.
     - Enable Realtime for the `public` schema and the `bookmarks` table.

---

## Google OAuth Setup Instructions

1. In Supabase, go to **Authentication → Providers → Google**.
2. Enable **Google** provider.
3. In the Google Cloud console, create OAuth 2.0 credentials:
   - Application type: **Web application**.
   - Authorized redirect URIs:
     - For local development: `http://localhost:3000/auth/callback`
     - For production: `https://YOUR_VERCEL_APP_URL/auth/callback`
4. Copy the **Client ID** and **Client Secret** into Supabase’s Google provider configuration and save.
5. In **Authentication → URL Configuration**, set:
   - **Site URL** (local dev): `http://localhost:3000`
   - For production: `https://YOUR_VERCEL_APP_URL`

---

## Environment Variables

Create a `.env.local` file in the project root (this file is **not** committed to git):

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_PUBLIC_KEY
```

For Vercel, set the same variables in the project’s **Environment Variables** settings:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## Local Development

1. **Clone the repository**

   ```bash
   git clone https://github.com/your-username/smart-bookmark-app.git
   cd smart-bookmark-app
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Create `.env.local` as described above and fill in your Supabase values.

4. **Run the development server**

   ```bash
   npm run dev
   ```

5. Open `http://localhost:3000` in your browser.
   - You should be redirected to `/login`.
   - Click **Continue with Google**, complete the OAuth flow, and you will land on the dashboard.

---

## Deployment (Vercel)

1. **Push to GitHub (or other Git provider)**.
2. In Vercel:
   - Click **New Project** and select the repository.
   - Vercel will auto‑detect **Next.js**.
3. **Configure environment variables** in Vercel project settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. **Deploy**.
5. Update Supabase settings:
   - In **Authentication → URL Configuration**:
     - Site URL: `https://YOUR_VERCEL_APP_URL`
   - In **Authentication → Providers → Google**:
     - Add `https://YOUR_VERCEL_APP_URL/auth/callback` as an authorized redirect URI.
6. After redeploy, visit your Vercel URL and verify login, bookmark creation, deletion, and realtime updates across multiple tabs.

---

## Database Schema (SQL Snippet)

```sql
create extension if not exists "uuid-ossp";

create table if not exists public.bookmarks (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  url text not null,
  created_at timestamp with time zone not null default now()
);

alter table public.bookmarks enable row level security;
```

RLS policies for `bookmarks` are shown in the **Supabase Setup** section above.

---

## Folder Structure

```text
smart-bookmark-app/
├─ app/
│  ├─ auth/
│  │  └─ callback/
│  │     └─ route.ts         # Supabase OAuth callback handler
│  ├─ login/
│  │  └─ page.tsx            # Google login page
│  ├─ globals.css            # Global styles (Tailwind)
│  ├─ layout.tsx             # Root layout
│  └─ page.tsx               # Authenticated dashboard page
├─ components/
│  ├─ AddBookmarkForm.tsx    # Form to add bookmarks
│  ├─ BookmarkList.tsx       # List + delete actions
│  ├─ Dashboard.tsx          # Main dashboard container
│  └─ Navbar.tsx             # Top navigation bar
├─ lib/
│  ├─ database.types.ts      # Supabase generated types
│  ├─ supabaseClient.ts      # Client-side Supabase helper
│  └─ supabaseServer.ts      # Server-side Supabase helper
├─ middleware.ts             # Route protection using Supabase Auth
├─ next-env.d.ts
├─ next.config.mjs
├─ package.json
├─ postcss.config.mjs
├─ tailwind.config.ts
├─ tsconfig.json
├─ .env.local                # Local env vars (gitignored)
└─ .gitignore
```

---

## Future Improvements

- **Tagging and search**
  - Add tags to bookmarks and enable filtering/search.
- **Bookmark metadata extraction**
  - Fetch page titles, favicons, and descriptions automatically via metadata scraping.
- **Folders or collections**
  - Group bookmarks into folders (e.g., Reading, Work, Learning).
- **Sorting and filtering**
  - Sort by created date, title, or custom priority.
- **Import / export**
  - Import bookmarks from the browser; export to JSON/CSV.
- **Mobile‑optimized layout**
  - Dedicated mobile navigation and gestures for frequently used actions.
- **Analytics**
  - Track click counts or last‑visited timestamps per bookmark.

---

## License

This project is open‑source and available under the [MIT License](https://opensource.org/licenses/MIT). You are free to use, modify, and distribute it for personal or commercial projects, subject to the terms of the license.
