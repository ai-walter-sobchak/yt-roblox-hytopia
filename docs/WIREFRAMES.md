# Minimal UI Wireframes (text)

## A) Home / Create Analysis

Header: “YT → Hytopia”

Card:
- Input: YouTube URL
- Optional: Title
- Optional: Notes (textarea)
- Tags (comma-separated)
- Button: “Create & Run”
- Secondary: “Create only”

Below card:
- Recent jobs list (title, status, createdAt) — optional MVP

## B) Job Detail `/jobs/:id`

Top bar:
- Title + status pill
- Buttons:
  - Run Ingest
  - Run Analyze
  - Run Synthesize
  - Generate Prompts
  - Run All (happy path)

Tabs:
1. Transcript
   - Language
   - Segments list w/ timestamps
   - Copy full transcript
2. Mechanics & Loops
   - Primary loop
   - Secondary loops
   - Retention mechanics chips
   - Citations (quote + timestamp)
3. Monetization Components
   - Currency table (simple list)
   - Sinks/sources
   - P2W risk score
4. Hytopia Game Spec
   - Rendered markdown
   - Differentiators list
   - “IP safety checklist” block
5. Cursor Prompt Packs
   - Accordion by phase
   - Copy button per prompt pack
