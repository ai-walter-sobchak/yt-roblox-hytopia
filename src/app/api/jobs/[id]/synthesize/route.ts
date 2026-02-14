import { NextResponse } from "next/server";
import { createSupabaseServerAdmin } from "@/lib/supabase/server";
import { getOpenAI } from "@/lib/llm/client";
import { HYTOPIA_SPEC_SYSTEM, hytopiaSpecUserPrompt } from "@/lib/llm/prompts";
import type { HytopiaSpec } from "@/lib/llm/types";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = createSupabaseServerAdmin();

  const { data: analysis, error: aErr } = await supabase
    .from("analyses")
    .select("analysis_json")
    .eq("job_id", id)
    .single();

  if (aErr || !analysis?.analysis_json) {
    return NextResponse.json({ error: "Analysis not found. Run analyze first." }, { status: 400 });
  }

  await supabase
    .from("analysis_jobs")
    .update({ status: "synthesizing", error: null })
    .eq("id", id);

  try {
    const resp = await getOpenAI().responses.create({
      model: "gpt-4.1-mini",
      input: [
        { role: "system", content: HYTOPIA_SPEC_SYSTEM },
        { role: "user", content: hytopiaSpecUserPrompt(JSON.stringify(analysis.analysis_json)) },
      ],
      text: { format: { type: "json_object" } },
    });

    const specJson = JSON.parse(resp.output_text) as HytopiaSpec;

    const specMarkdown =
      `# ${specJson.one_liner ?? "Untitled Hytopia Concept"}\n\n` +
      `## Pillars\n${(specJson.pillars ?? []).map((p) => `- ${p}`).join("\n")}\n\n` +
      `## Differentiators\n${(specJson.differentiators ?? []).map((d) => `- ${d}`).join("\n")}\n\n` +
      `## Core Loop\n- 30s: ${specJson.core_loop_30s ?? "TBD"}\n- 3m: ${specJson.core_loop_3m ?? "TBD"}\n- 30m: ${specJson.core_loop_30m ?? "TBD"}\n\n` +
      `## Systems\n${Object.entries(specJson.systems ?? {})
        .map(([k, v]) => `### ${k}\n${v}`)
        .join("\n\n")}\n\n` +
      `## Economy\n${specJson.economy_outline ?? "TBD"}\n\n` +
      `## Content Plan\n${specJson.content_plan ?? "TBD"}\n\n` +
      `## MVP Scope\n${(specJson.mvp_scope ?? []).map((s) => `- ${s}`).join("\n")}\n\n` +
      `## Risks\n${(specJson.risks ?? []).map((r) => `- ${r}`).join("\n")}\n\n` +
      `## IP Safety Checklist\n${(specJson.ip_safety_checklist ?? [])
        .map((i) => `- ${i.sourceElement}: **${i.decision}** — ${i.notes}`)
        .join("\n")}\n`;

    // IMPORTANT: insert (not upsert) + select verification
    const { data: inserted, error: sErr } = await supabase
      .from("game_specs")
      .insert({
        job_id: id,
        model: resp.model,
        spec_markdown: specMarkdown,
        spec_json: specJson,
        differentiators: specJson.differentiators ?? [],
        ip_safety_checklist_json: specJson.ip_safety_checklist ?? null,
      })
      .select("job_id")
      .single();

    if (sErr || !inserted?.job_id) {
      throw new Error(`Failed to persist spec: ${sErr?.message ?? "unknown error"}`);
    }

    await supabase
      .from("analysis_jobs")
      .update({ status: "queued", error: null })
      .eq("id", id);

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    await supabase
      .from("analysis_jobs")
      .update({ status: "failed", error: String(e?.message ?? e) })
      .eq("id", id);

    return NextResponse.json({ error: String(e?.message ?? e) }, { status: 400 });
  }
}
