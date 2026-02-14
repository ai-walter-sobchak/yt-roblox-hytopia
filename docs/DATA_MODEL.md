# Data Model (Supabase Postgres)

## Entities

### `analysis_jobs`
Represents one end-to-end run from a YouTube URL.
- `id` uuid pk
- `created_at` timestamptz
- `created_by` uuid null (auth user)
- `title` text null (user label)
- `youtube_url` text not null
- `youtube_video_id` text not null
- `status` text not null: `queued|ingesting|analyzing|synthesizing|ready|failed`
- `error` text null
- `notes` text null
- `tags` text[] default '{}'

### `video_sources`
- `id` uuid pk
- `job_id` uuid fk → analysis_jobs
- `platform` text default 'youtube'
- `channel_name` text null
- `video_title` text null
- `published_at` timestamptz null
- `duration_seconds` int null

### `transcripts`
- `id` uuid pk
- `job_id` uuid fk
- `language` text
- `transcript_text` text
- `segments_json` jsonb (array of {text,start,duration})

### `analyses`
Structured Roblox tutorial analysis.
- `id` uuid pk
- `job_id` uuid fk
- `model` text
- `analysis_json` jsonb
- `loop_primary` text
- `loop_secondary` text[]
- `retention_mechanics` text[]
- `monetization_json` jsonb
- `citations_json` jsonb (array of {claim, segmentIndex|start, quote})

#### Monetization components fields (inside `monetization_json`)
Recommended schema:
- `currencies`: [{name, earnWays[], spendWays[], isPremium:boolean}]
- `sinks`: [{name, whatItConsumes, whyPlayersPay}]
- `sources`: [{name, howEarned, cadence}]
- `passes`: [{name, benefit, priceRange, fairnessNotes}]
- `cosmetics`: [{type, acquisition, rarityModel}]
- `gacha_or_rng`: {used:boolean, description, pity:boolean, complianceNotes}
- `ads`: {used:boolean, placements[]}
- `bundles`: [{name, contents, anchoringStrategy}]
- `subscriptions`: [{name, benefits, renewalCadence}]
- `event_sales`: [{eventName, offerType, urgencyMechanic}]
- `p2w_risk`: {score:0-10, notes}

### `game_specs`
Hytopia spec output.
- `id` uuid pk
- `job_id` uuid fk
- `model` text
- `spec_markdown` text
- `spec_json` jsonb
- `differentiators` text[]
- `ip_safety_checklist_json` jsonb

### `prompt_packs`
Cursor prompt packs, grouped by phase.
- `id` uuid pk
- `job_id` uuid fk
- `phase` text (e.g., `phase0_setup`, `phase1_core_loop`)
- `title` text
- `prompts_markdown` text
- `prompts_json` jsonb

## Indexes
- `analysis_jobs(youtube_video_id)`
- `analysis_jobs(status)`
- `prompt_packs(job_id, phase)` unique

## RLS
MVP options:
1. **Public read/share** with unguessable ids; write allowed to authenticated users only
2. Fully authenticated CRUD with per-user ownership
