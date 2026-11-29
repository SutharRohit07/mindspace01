<<<<<<< HEAD
# MindSpace 🌿

A voluntary, anonymous, low-pressure student mental well-being community platform (PuneHacks).

> **Disclaimer:** MindSpace supports everyday well-being and does **not** diagnose or replace professional mental health care.

## Features
- **Anonymous Auth:** Email + password with unique anonymous username (3–20 chars) and avatar emoji.
- **Interest Circles:** Join/leave circles, post anonymously, threaded replies, support hearts, report button, edit/delete own content.
- **Private Check-ins & Growth Timeline:** Owner-only mood check-ins (5-point scale + tags + private note), 7/30-day mood trend chart, gentle insights, weekly reflections, JSON export & delete.
- **Campus Challenges & Events:** RSVP, opt-in anonymous buddy matching, real-time buddy chat.
- **Trusted Support Network:** Verified helplines (Tele-MANAS 14416, KIRAN 1800-599-0019, Emergency 112), campus counsellors, anonymous counsellor request form, and "How to support a friend" guide.
- **Safety & Moderation:** Content filter, crisis detection banner with helplines, rate limiting, and role-gated moderation queue & admin dashboard.

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure Supabase:**
   - Create a new project at [supabase.com](https://supabase.com).
   - Open **SQL Editor → New Query**, paste the contents of `supabase/schema.sql`, and run it.
   - Copy `.env.example` to `.env.local` and fill in your Supabase URL, Anon Key, and Service Role Key.

3. **Run the dev server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

4. **Run tests:**
   ```bash
   npm test
   ```

## Deploying to Vercel + Supabase

1. Push this repository to GitHub.
2. Go to [vercel.com](https://vercel.com) → **New Project** → import your repo.
3. Add the environment variables from `.env.example`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_APP_URL` (your `https://your-app.vercel.app` URL)
4. In Supabase **Authentication → URL Configuration**, add your Vercel URL to **Site URL** and **Redirect URLs** (`https://your-app.vercel.app/auth/callback`).
5. Deploy!
=======
# mindspace01
>>>>>>> origin/main
