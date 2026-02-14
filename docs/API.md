# API Route Design (Next.js App Router)

Base: `/api`

## POST `/api/jobs`
Create job from YouTube URL.
- body: `{ youtubeUrl: string, title?: string, notes?: string, tags?: string[] }`
- returns: `{ jobId }`

## POST `/api/jobs/:id/ingest`
Fetch transcript + store.
- returns: `{ ok: true }`

## POST `/api/jobs/:id/analyze`
Analyze transcript for gameplay loops + retention + monetization components.
- returns: `{ ok: true }`

## POST `/api/jobs/:id/synthesize`
Create differentiated Hytopia spec.
- returns: `{ ok: true }`

## POST `/api/jobs/:id/prompts`
Generate Cursor prompt packs by phase.
- returns: `{ ok: true }`

## GET `/api/jobs/:id`
Get hydrated job view (job + transcript + analysis + spec + prompt packs).

## Implementation notes
- Use Supabase **service role** key on server routes that write.
- Add lightweight rate limiting (per IP) in middleware or route handler.
- Consider background execution via Supabase Edge Functions / queue later. MVP executes sequentially.
