"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [tags, setTags] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function create(runAll: boolean) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          youtubeUrl,
          title: title || undefined,
          notes: notes || undefined,
          tags: tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to create job");

      router.push(`/jobs/${json.jobId}${runAll ? "?run=1" : ""}`);
    } catch (e: any) {
      setError(String(e?.message ?? e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="max-w-2xl mx-auto p-6 space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">YT Roblox → Hytopia</h1>
        <p className="text-sm text-neutral-600">
          Paste a Roblox tutorial YouTube URL. We ingest transcript-first, analyze loops/retention/monetization components, then generate a differentiated Hytopia spec + Cursor prompt packs.
        </p>
      </header>

      <section className="border rounded-xl p-5 space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">YouTube URL</label>
          <input className="w-full border rounded px-3 py-2" value={youtubeUrl} onChange={(e) => setYoutubeUrl(e.target.value)} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-2">
            <label className="text-sm font-medium">Title (optional)</label>
            <input className="w-full border rounded px-3 py-2" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Tags (comma)</label>
            <input className="w-full border rounded px-3 py-2" value={tags} onChange={(e) => setTags(e.target.value)} />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Notes (optional)</label>
          <textarea className="w-full border rounded px-3 py-2" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        <div className="flex gap-2">
          <button disabled={busy} className="px-4 py-2 rounded bg-black text-white" onClick={() => create(true)}>
            {busy ? "Working…" : "Create & Run"}
          </button>
          <button disabled={busy} className="px-4 py-2 rounded border" onClick={() => create(false)}>
            Create only
          </button>
        </div>
      </section>

      <section className="text-xs text-neutral-500 space-y-1">
        <p>IP safety: output is designed to transform patterns into original concepts. Do not copy names/assets/mechanics 1:1.</p>
        <p>Transcript-first: if a video has no transcript, you’ll get an ingest error (add manual paste in next iteration).</p>
      </section>
    </main>
  );
}
