import { NextResponse } from "next/server";
import { createSupabaseServerAdmin } from "@/lib/supabase/server";
import { getOpenAI } from "@/lib/llm/client";
import { ROBLOX_ANALYSIS_SYSTEM, robloxAnalysisUserPrompt } from "@/lib/llm/prompts";
import type { RobloxAnalysis } from "@/lib/llm/types";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = createSupabaseServerAdmin();

  const { data: transcript, error: tErr } = await supabase
    .from("transcripts")
    .select("transcript_text,segments_json")
    .eq("job_id", id)
    .single();
  if (tErr) return NextResponse.json({ error: "Transcript not found. Run ingest first." }, { status: 400 });

  await supabase.from("analysis_jobs").update({ status: "analyzing", error: null }).eq("id", id);

  try {
    const resp = await getOpenAI().responses.create({
      model: "gpt-4.1-mini",
      input: [
        { role: "system", content: ROBLOX_ANALYSIS_SYSTEM },
        { role: "user", content: robloxAnalysisUserPrompt(transcript.transcript_text) },
      ],
      text: { format: { type: "json_object" } },
    });

    const jsonText = resp.output_text;
    const analysis = JSON.parse(jsonText) as RobloxAnalysis;

    const { error: aErr } = await supabase.from("analyses").upsert({
      job_id: id,
      model: resp.model,
      analysis_json: analysis,
      loop_primary: analysis.primary_loop,
      loop_secondary: analysis.secondary_loops ?? [],
      retention_mechanics: analysis.retention_mechanics ?? [],
      monetization_json: analysis.monetization_components ?? null,
      citations_json: analysis.citations ?? null,
    });
    if (aErr) throw new Error(aErr.message);

    await supabase.from("analysis_jobs").update({ status: "queued" }).eq("id", id);
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    await supabase.from("analysis_jobs").update({ status: "failed", error: String(e?.message ?? e) }).eq("id", id);
    return NextResponse.json({ error: String(e?.message ?? e) }, { status: 400 });
  }
}
