# YT Roblox → Hytopia Spec Generator (MVP)

Hosted public web app (Next.js App Router + Supabase + Vercel) that:

1. Ingests YouTube tutorial URLs (transcript-first)
2. Analyzes Roblox tutorial videos for gameplay loops + “addictive mechanics” (ethically framed as engagement/retention loops)
3. Synthesizes a **differentiated** Hytopia game spec (original design, not derivative)
4. Generates **Cursor prompt packs** grouped by development phase

## Quickstart

### 1) Env
Create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
OPENAI_API_KEY=
# optional
APP_BASE_URL=http://localhost:3000
```

### 2) Supabase schema
Apply SQL in `supabase/schema.sql` (Dashboard → SQL Editor).

### 3) Run

```bash
npm run dev
```

## Deploy (Vercel)
- Add the same env vars in Vercel project settings.
- Set `SUPABASE_SERVICE_ROLE_KEY` as **server-side only**.

## Notes
- Transcript-first via `youtube-transcript` (no API key). Some videos may not have transcripts.
- LLM calls are done server-side in API routes.

## Docs
- `docs/PRD.md`
- `docs/API.md`
- `docs/DATA_MODEL.md`
- `docs/WIREFRAMES.md`
- `docs/MVP_PLAN.md`
- `docs/IP_SAFETY_TEMPLATE.md`
