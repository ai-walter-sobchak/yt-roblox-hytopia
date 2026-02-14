import { NextResponse } from "next/server";
import { z } from "zod";
import { extractYouTubeVideoId } from "@/lib/youtube";
import { createSupabaseServerAdmin } from "@/lib/supabase/server";

const Body = z.object({
  youtubeUrl: z.string().url(),
  title: z.string().min(1).optional(),
  notes: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

export async function POST(req: Request) {
  const supabase = createSupabaseServerAdmin();
  const json = await req.json();
  const body = Body.parse(json);

  const videoId = extractYouTubeVideoId(body.youtubeUrl);

  const { data, error } = await supabase
    .from("analysis_jobs")
    .insert({
      youtube_url: body.youtubeUrl,
      youtube_video_id: videoId,
      title: body.title ?? null,
      notes: body.notes ?? null,
      tags: body.tags ?? [],
      status: "queued",
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ jobId: data.id });
}
