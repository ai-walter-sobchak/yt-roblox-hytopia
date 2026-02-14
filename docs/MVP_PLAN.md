# MVP Implementation Plan

## Milestone 0 — Project setup (0.5 day)
- Next.js app router + Tailwind (done)
- Add Supabase client/server helpers
- Add env var validation

## Milestone 1 — Data + Supabase (0.5–1 day)
- Create tables + RLS baseline (`supabase/schema.sql`)
- Server-side CRUD via service role key

## Milestone 2 — Ingestion (0.5 day)
- Parse YouTube URL → `videoId`
- Fetch transcript via `youtube-transcript`
- Persist transcript

## Milestone 3 — Analysis (1 day)
- LLM prompt: extract loops/retention/monetization components with citations
- Store `analysis_json` + helper columns

## Milestone 4 — Spec synthesis (1 day)
- LLM prompt: generate differentiated Hytopia spec + differentiators + IP safety checklist
- Store markdown + json

## Milestone 5 — Cursor prompt packs (0.5–1 day)
- LLM prompt: generate phase-based prompt packs with acceptance criteria
- Store `prompt_packs`

## Milestone 6 — UI (1 day)
- Home create form
- Job detail page + tabs
- Run All pipeline button

## Milestone 7 — Hardening (0.5 day)
- Basic rate limiting
- Error handling + retries
- Minimal logging

## File list (MVP)

```text
src/
  app/
    page.tsx
    jobs/[id]/page.tsx
    api/
      jobs/route.ts
      jobs/[id]/route.ts
      jobs/[id]/ingest/route.ts
      jobs/[id]/analyze/route.ts
      jobs/[id]/synthesize/route.ts
      jobs/[id]/prompts/route.ts
  components/
    JobRunner.tsx
    Tabs.tsx
  lib/
    env.ts
    supabase/
      server.ts
      client.ts
    youtube.ts
    llm/
      client.ts
      prompts.ts
      types.ts
supabase/
  schema.sql
  seed.sql (optional)
docs/
  PRD.md API.md DATA_MODEL.md WIREFRAMES.md MVP_PLAN.md IP_SAFETY_TEMPLATE.md
```

## Nice-to-haves
- Auth + per-user workspace
- Background jobs/queue
- “Compare videos” (multi-source synthesis)
- Vector search over transcript segments
