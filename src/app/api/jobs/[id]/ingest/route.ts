import { NextResponse } from "next/server";
import { createSupabaseServerAdmin } from "@/lib/supabase/server";
import { YoutubeTranscript } from "youtube-transcript";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = createSupabaseServerAdmin();

  const { data: job, error: jobError } = await supabase
    .from("analysis_jobs")
    .select("id,youtube_url,youtube_video_id")
    .eq("id", id)
    .single();
  if (jobError) return NextResponse.json({ error: jobError.message }, { status: 404 });

  await supabase.from("analysis_jobs").update({ status: "ingesting", error: null }).eq("id", id);

  try {
    const segments = await YoutubeTranscript.fetchTranscript(job.youtube_video_id);
    const transcriptText = segments.map((s) => s.text).join(" ");

    const { error: upsertError } = await supabase
      .from("transcripts")
      .upsert({
        job_id: id,
        language: "unknown",
        transcript_text: transcriptText,
        segments_json: segments,
      })
      .eq("job_id", id);

    if (upsertError) throw new Error(upsertError.message);

    await supabase.from("analysis_jobs").update({ status: "queued" }).eq("id", id);
    return NextResponse.json({ ok: true, segmentsCount: segments.length });
  } catch (e: any) {
    await supabase.from("analysis_jobs").update({ status: "failed", error: String(e?.message ?? e) }).eq("id", id);
    return NextResponse.json({ error: String(e?.message ?? e) }, { status: 400 });
  }
}
