# PRD — YT Roblox Tutorial Analyzer → Hytopia Spec + Cursor Prompt Packs

## 1. Overview
**Goal:** Turn Roblox tutorial YouTube URLs into structured insights about gameplay/retention loops, then produce an **original** Hytopia game spec and phase-based Cursor prompt packs.

**Target users:**
- Indie devs / small studios researching Roblox tutorial patterns
- Hytopia creators who want a rapid, differentiated concept + build prompts

**Non-goals (MVP):**
- Full video/audio ingestion (transcript-only first)
- Multi-user collaboration, comments, permissions
- Automated Hytopia code generation (we generate prompts/specs, not the full game)

## 2. Core user stories
1. As a user, I can paste a YouTube URL and create an analysis job.
2. As a user, I can see ingestion status (transcript fetched / failed).
3. As a user, I can view extracted loops/mechanics/monetization components.
4. As a user, I can generate a Hytopia game spec that is **not derivative** and includes differentiation constraints.
5. As a user, I can download/copy Cursor prompt packs grouped by phase (Discovery, Core Loop, Systems, Economy, Content, Tech, QA/Launch).

## 3. UX summary
- Single-page “Create Analysis” form (URL, optional notes, tags)
- Analysis detail page with tabs:
  - Transcript
  - Mechanics/Loops
  - Monetization Components
  - Hytopia Spec
  - Cursor Prompt Packs

## 4. System architecture
- **Next.js (App Router)** hosted on Vercel
- **Supabase Postgres** for persistence
- **Supabase Storage** optional for storing transcript JSON (MVP keeps in DB)
- **Server-side API routes**:
  - Ingest transcript
  - Run LLM analysis
  - Synthesize spec
  - Generate prompt packs

## 5. Data lifecycle
1. URL submitted → `analysis_jobs` row created (status: `queued`)
2. Transcript fetch → `video_sources` + `transcripts`
3. LLM analysis → `analyses` row created
4. Spec synthesis → `game_specs` row created
5. Prompt pack generation → `prompt_packs` rows created by phase

## 6. Functional requirements
### Ingestion
- Accept YouTube URLs (watch, share, shorts, youtu.be)
- Normalize to `video_id`
- Fetch transcript (preferred language: en; fallback to first available)
- Store transcript text + segments

### Analysis (Roblox tutorial)
Return a structured object:
- Game loop(s): primary loop, secondary loops
- Engagement/retention mechanisms: progression, variable rewards, streaks, social proof, scarcity, daily rewards, collection sets, etc.
- Onboarding pattern: tutorial gating, first-session “aha”
- Difficulty/skill ramp
- Session structure: average loop time, checkpoints
- Content cadence: levels, upgrades, events
- Monetization components (see fields in Data Model)
- Ethical considerations (avoid manipulative dark patterns)

### Hytopia spec synthesis
- Generate **original** concept: unique theme, setting, mechanics
- “Differentiation constraints”:
  - No copying names, assets, exact maps, or signature mechanics
  - Must change the core verb(s), economy, and progression
  - Must include 3–5 explicit differentiators
- Output sections:
  - One-liner, pillars, target audience
  - Core loop (30s/3m/30m)
  - Systems (progression, economy, crafting, social, UGC)
  - Content plan
  - Technical architecture assumptions for Hytopia
  - MVP scope + risks

### Cursor prompt packs
Phases with prompt bundles:
- Phase 0: Repo setup + conventions
- Phase 1: Core loop prototype
- Phase 2: Progression + inventory
- Phase 3: Economy + monetization-friendly components (non-P2W)
- Phase 4: Live ops events + retention
- Phase 5: Polish, QA, launch checklist

Each prompt pack includes:
- Goal
- Constraints
- File targets
- Acceptance criteria

## 7. Non-functional requirements
- Public app, but requires auth for saving (Supabase Auth) — MVP can be anonymous + shareable links
- Rate limiting on API routes
- Observability: store LLM prompt + model + token counts (best-effort)

## 8. Risks & mitigations
- **Transcript unavailable** → show error + allow manual paste
- **LLM hallucination** → cite transcript segments, keep confidence levels
- **IP copying** → enforce “not copying” checklist + similarity warnings

## 9. Success metrics (MVP)
- Time from URL → spec < 2 minutes for typical transcript
- % successful transcript fetch
- % users generating prompt packs after spec
