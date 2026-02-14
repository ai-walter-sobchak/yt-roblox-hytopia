import { NextResponse } from "next/server";
import { createSupabaseServerAdmin } from "@/lib/supabase/server";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = createSupabaseServerAdmin();

  const { data: job, error: jobError } = await supabase
    .from("analysis_jobs")
    .select("*")
    .eq("id", id)
    .single();
  if (jobError) return NextResponse.json({ error: jobError.message }, { status: 404 });

  const [{ data: transcript }, { data: analysis }, { data: spec }, { data: packs }] = await Promise.all([
    supabase.from("transcripts").select("*").eq("job_id", id).maybeSingle(),
    supabase.from("analyses").select("*").eq("job_id", id).maybeSingle(),
    supabase.from("game_specs").select("*").eq("job_id", id).maybeSingle(),
    supabase.from("prompt_packs").select("*").eq("job_id", id).order("created_at", { ascending: true }),
  ]);

  return NextResponse.json({ job, transcript, analysis, spec, promptPacks: packs ?? [] });
}
