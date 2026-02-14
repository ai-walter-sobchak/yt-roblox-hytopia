import { NextResponse } from "next/server";
import { createSupabaseServerAdmin } from "@/lib/supabase/server";
import { getOpenAI } from "@/lib/llm/client";
import { PROMPT_PACKS_SYSTEM, promptPacksUserPrompt } from "@/lib/llm/prompts";
import type { PromptPack } from "@/lib/llm/types";

function safeSnippet(s: string | undefined | null, n = 1200) {
  if (!s) return "(no output_text)";
  return s.length > n ? s.slice(0, n) + "…" : s;
}

function asArray<T>(v: any): T[] {
  return Array.isArray(v) ? (v as T[]) : [];
}

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = createSupabaseServerAdmin();

  // Mark status early
  await supabase.from("analysis_jobs").update({ status: "prompting", error: null }).eq("id", id);

  // Load spec JSON (avoid .single() brittleness)
  const { data: specs, error: sErr } = await supabase
    .from("game_specs")
    .select("spec_json")
    .eq("job_id", id)
    .limit(1);

  if (sErr) {
    await supabase
      .from("analysis_jobs")
      .update({ status: "failed", error: `Spec lookup failed: ${sErr.message}` })
      .eq("id", id);

    return NextResponse.json({ error: `Spec lookup failed: ${sErr.message}` }, { status: 400 });
  }

  const spec = specs?.[0]?.spec_json;
  if (!spec) {
    await supabase
      .from("analysis_jobs")
      .update({ status: "failed", error: "Spec not found in game_specs for this job_id" })
      .eq("id", id);

    return NextResponse.json({ error: "Spec not found. Run synthesize first." }, { status: 400 });
  }

  try {
    async function callModel(extraNudge?: string) {
      return await getOpenAI().responses.create({
        model: "gpt-4.1-mini",
        input: [
          { role: "system", content: PROMPT_PACKS_SYSTEM },
          {
            role: "user",
            content:
              promptPacksUserPrompt(JSON.stringify(spec)) +
              (extraNudge ? `\n\nIMPORTANT FIX REQUEST:\n${extraNudge}` : ""),
          },
        ],
        text: { format: { type: "json_object" } },
      });
    }

    // Attempt 1
    let resp = await callModel();

    // Parse model JSON
    let raw: any = {};
    try {
      raw = JSON.parse(resp.output_text);
    } catch {
      // Attempt 2: ask for strict schema
      resp = await callModel(
        'Your previous output was not valid JSON with top-level {"packs": [...]}. Return ONLY valid JSON with top-level key "packs" containing 5+ phases, each with non-empty prompts.'
      );
      try {
        raw = JSON.parse(resp.output_text);
      } catch {
        throw new Error(`Prompt packs JSON parse failed. Raw: ${safeSnippet(resp.output_text)}`);
      }
    }

    // Accept multiple shapes
    // Expected: { packs: [...] }
    // Also allow: { prompt_packs: [...] }, { promptPacks: [...] }, { data: { packs: [...] } }
    const packs: PromptPack[] = [
      ...asArray<PromptPack>(raw?.packs),
      ...asArray<PromptPack>(raw?.prompt_packs),
      ...asArray<PromptPack>(raw?.promptPacks),
      ...asArray<PromptPack>(raw?.data?.packs),
    ];

    // De-dupe by (phase,title)
    const key = (p: any) => `${String(p?.phase ?? "")}::${String(p?.title ?? "")}`;
    const seen = new Set<string>();
    const uniqPacks: PromptPack[] = [];
    for (const p of packs) {
      const k = key(p);
      if (!k || seen.has(k)) continue;
      seen.add(k);
      uniqPacks.push(p);
    }

    // If empty, do one corrective retry with a strong nudge.
    if (!uniqPacks.length) {
      resp = await callModel(
        'You returned zero packs. Return 5+ packs (Phase 0–4) in {"packs": [...]} where each pack has non-empty prompts and each prompt includes name, goal, files, constraints, acceptance_criteria, prompt.'
      );
      try {
        raw = JSON.parse(resp.output_text);
      } catch {
        const msg = `Prompt packs empty + retry parse failed. Model raw: ${safeSnippet(resp.output_text)}`;
        await supabase.from("analysis_jobs").update({ status: "failed", error: msg }).eq("id", id);
        return NextResponse.json({ error: "Prompt packs empty (model returned none)." }, { status: 400 });
      }

      const packsRetry: PromptPack[] = [
        ...asArray<PromptPack>(raw?.packs),
        ...asArray<PromptPack>(raw?.prompt_packs),
        ...asArray<PromptPack>(raw?.promptPacks),
        ...asArray<PromptPack>(raw?.data?.packs),
      ];

      const seen2 = new Set<string>();
      const uniq2: PromptPack[] = [];
      for (const p of packsRetry) {
        const k = key(p);
        if (!k || seen2.has(k)) continue;
        seen2.add(k);
        uniq2.push(p);
      }
      // overwrite if we got something
      if (uniq2.length) {
        uniqPacks.length = 0;
        uniqPacks.push(...uniq2);
      }

      if (!uniqPacks.length) {
        const msg = `Prompt packs empty after retry. Model raw: ${safeSnippet(resp.output_text)}`;
        await supabase.from("analysis_jobs").update({ status: "failed", error: msg }).eq("id", id);
        return NextResponse.json({ error: "Prompt packs empty (model returned none)." }, { status: 400 });
      }
    }

    // Validate each pack has prompts; if not, fail loud with raw
    const badPack = uniqPacks.find((p: any) => !Array.isArray(p?.prompts) || p.prompts.length === 0);
    if (badPack) {
      const msg = `Prompt pack missing prompts (phase=${badPack.phase}, title=${badPack.title}). Raw: ${safeSnippet(
        resp.output_text
      )}`;
      await supabase.from("analysis_jobs").update({ status: "failed", error: msg }).eq("id", id);
      return NextResponse.json({ error: "Prompt pack missing prompts (model output incomplete)." }, { status: 400 });
    }

    // Clean reruns (keep your current behavior)
    const { error: delErr } = await supabase.from("prompt_packs").delete().eq("job_id", id);
    if (delErr) throw new Error(delErr.message);

    // Insert packs
    for (const pack of uniqPacks) {
      const title = pack.title ?? `${pack.phase ?? "phase"} pack`;

      const md =
        `# ${title}\n\n` +
        (pack.prompts ?? [])
          .map((p: any) => {
            const constraints = (p.constraints ?? []).map((c: string) => `- ${c}`).join("\n") || "- (none)";
            const files = (p.files ?? []).map((f: string) => `- ${f}`).join("\n") || "- (none)";
            const ac =
              (p.acceptance_criteria ?? []).map((a: string) => `- ${a}`).join("\n") || "- (none)";
            const goal = p.goal ?? "(no goal provided)";
            const name = p.name ?? "Untitled Prompt";
            const prompt = p.prompt ?? "";

            return (
              `## ${name}\n\n` +
              `**Goal:** ${goal}\n\n` +
              `**Constraints:**\n${constraints}\n\n` +
              `**Files:**\n${files}\n\n` +
              `**Acceptance Criteria:**\n${ac}\n\n` +
              `**Prompt:**\n\n\`\`\`\n${prompt}\n\`\`\`\n`
            );
          })
          .join("\n\n");

      const { error } = await supabase.from("prompt_packs").insert({
        job_id: id,
        phase: pack.phase,
        title,
        prompts_markdown: md,
        prompts_json: pack,
      });

      if (error) throw new Error(error.message);
    }

    await supabase.from("analysis_jobs").update({ status: "ready", error: null }).eq("id", id);
    return NextResponse.json({ ok: true, count: uniqPacks.length });
  } catch (e: any) {
    await supabase
      .from("analysis_jobs")
      .update({ status: "failed", error: String(e?.message ?? e) })
      .eq("id", id);

    return NextResponse.json({ error: String(e?.message ?? e) }, { status: 400 });
  }
}
