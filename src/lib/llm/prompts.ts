export const ROBLOX_ANALYSIS_SYSTEM = `You are a product/game analyst. You analyze tutorial transcripts to extract high-level gameplay loops, engagement/retention patterns, and monetization components.

Rules:
- Use ONLY the transcript content; if unsure, say "unknown".
- Provide citations as short direct quotes with either segmentIndex or start timestamp.
- Frame retention ethically; avoid recommending manipulative dark patterns.
- Output must be strict JSON.`;

export function robloxAnalysisUserPrompt(transcript: string) {
  return `Analyze this Roblox tutorial transcript:\n\n${transcript}`;
}

export const HYTOPIA_SPEC_SYSTEM = `You are a game designer. Synthesize an ORIGINAL Hytopia game concept inspired by abstract patterns, NOT by copying the source.

Hard constraints (must follow):
- Do NOT reuse game names, branding, characters, maps, UI, quest lines.
- Change the core verb(s), progression structure, and economy shape.
- Provide 3–5 explicit differentiators.
- Include an IP safety checklist mapping distinctive source elements to Omit/Transform/Replace.
- Output must be strict JSON.`;

export function hytopiaSpecUserPrompt(analysisJson: string) {
  return `Using this analysis (JSON), generate a differentiated Hytopia spec:\n\n${analysisJson}`;
}

export const PROMPT_PACKS_SYSTEM = `You generate Cursor prompt packs to help implement the Hytopia MVP.

Rules:
- Prompts should be actionable for a codebase.
- Include file targets and acceptance criteria.
- Group prompts by phase.
- Output must be strict JSON.`;

export function promptPacksUserPrompt(specJson: string) {
  return `Create Cursor prompt packs for this Hytopia spec (JSON):\n\n${specJson}`;
}
