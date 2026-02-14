import { NextResponse } from "next/server";
import { createSupabaseServerAdmin } from "@/lib/supabase/server";
import { getOpenAI } from "@/lib/llm/client";
import { PROMPT_PACKS_SYSTEM, promptPacksUserPrompt } from "@/lib/llm/prompts";
import type { PromptPack } from "@/lib/llm/types";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = createSupabaseServerAdmin();

  const { data: spec, error: sErr } = await supabase
    .from("game_specs")
    .select("spec_json")
    .eq("job_id", id)
    .single();
  if (sErr) return NextResponse.json({ error: "Spec not found. Run synthesize first." }, { status: 400 });

  try {
    const resp = await getOpenAI().responses.create({
      model: "gpt-4.1-mini",
      input: [
        { role: "system", content: PROMPT_PACKS_SYSTEM },
        { role: "user", content: promptPacksUserPrompt(JSON.stringify(spec.spec_json)) },
      ],
      text: { format: { type: "json_object" } },
    });

    const parsed = JSON.parse(resp.output_text) as { packs: PromptPack[] };
    const packs = parsed.packs ?? [];

    for (const pack of packs) {
      const md = `# ${pack.title}\n\n` +
        (pack.prompts ?? []).map((p) =>
          `## ${p.name}\n\n` +
          `**Goal:** ${p.goal}\n\n` +
          `**Constraints:**\n${(p.constraints ?? []).map((c) => `- ${c}`).join("\n")}\n\n` +
          `**Files:**\n${(p.files ?? []).map((f) => `- ${f}`).join("\n")}\n\n` +
          `**Acceptance Criteria:**\n${(p.acceptance_criteria ?? []).map((a) => `- ${a}`).join("\n")}\n\n` +
          `**Prompt:**\n\n\`\`\`\n${p.prompt}\n\`\`\`\n`
        ).join("\n\n");

      const { error } = await supabase.from("prompt_packs").upsert({
        job_id: id,
        phase: pack.phase,
        title: pack.title,
        prompts_markdown: md,
        prompts_json: pack,
      });
      if (error) throw new Error(error.message);
    }

    await supabase.from("analysis_jobs").update({ status: "ready" }).eq("id", id);
    return NextResponse.json({ ok: true, count: packs.length });
  } catch (e: any) {
    await supabase.from("analysis_jobs").update({ status: "failed", error: String(e?.message ?? e) }).eq("id", id);
    return NextResponse.json({ error: String(e?.message ?? e) }, { status: 400 });
  }
}
