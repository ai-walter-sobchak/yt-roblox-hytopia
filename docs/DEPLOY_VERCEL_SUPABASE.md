# Deploy (Vercel + Supabase)

This app is designed to be hosted publicly on Vercel with Supabase (Postgres) as the backing store.

## 0) Prereqs
- A Supabase account
- A Vercel account
- An OpenAI API key
- A Git repo for this project (GitHub recommended)

## 1) Create Supabase project
1. Create a new Supabase project.
2. In the Supabase dashboard, open **SQL Editor**.
3. Run: `supabase/schema.sql` (from this repo). This creates:
   - tables: `analysis_jobs`, `transcripts`, `analyses`, `game_specs`, `prompt_packs`
   - RLS policies suitable for a public demo (public read; server-side writes via service role)

## 2) Collect environment variables
From Supabase **Project Settings → API**:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`  ⚠️ server-side only

From OpenAI:
- `OPENAI_API_KEY`

Optional (recommended):
- `OPENAI_MODEL_ANALYSIS` (default currently hardcoded to `gpt-4.1-mini`)

## 3) Put the code in GitHub (recommended)
From the project root:
```bash
cd yt-roblox-hytopia

git remote add origin <YOUR_GITHUB_REPO_URL>
git push -u origin main
```

## 4) Deploy on Vercel
1. In Vercel, click **Add New → Project** and import the GitHub repo.
2. Framework preset: **Next.js**.
3. Add environment variables (Project → Settings → Environment Variables):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `OPENAI_API_KEY`
4. Deploy.

## 5) Smoke test
1. Open the deployed URL.
2. Create a job with a YouTube URL.
3. Open the job page with `?run=1` to auto-run pipeline.
4. Confirm prompt packs are created.

## Notes / security
- This is intentionally **public**. Anyone can create jobs.
- Writes to Supabase happen server-side using `SUPABASE_SERVICE_ROLE_KEY`. Do not expose this key to the browser.
- If you want to rate-limit / prevent abuse:
  - add a simple API key gate
  - add Vercel Edge Middleware rate limiting
  - or add Supabase Auth + per-user ownership.
