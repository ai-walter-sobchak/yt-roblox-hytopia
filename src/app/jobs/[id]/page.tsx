"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { JobRunner } from "@/components/JobRunner";

type JobView = {
  job: any;
  transcript: any | null;
  analysis: any | null;
  spec: any | null;
  promptPacks: any[];
};

export default function JobPage({ params }: { params: { id: string } }) {
  const search = useSearchParams();
  const autoRun = search.get("run") === "1";

  const [data, setData] = useState<JobView | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await fetch(`/api/jobs/${params.id}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.error ?? "Failed to load");
    setData(json);
  }

  useEffect(() => {
    load().catch((e) => setError(String(e?.message ?? e)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  const transcriptPreview = useMemo(() => {
    const t = data?.transcript?.transcript_text as string | undefined;
    if (!t) return "(none)";
    return t.length > 1200 ? t.slice(0, 1200) + "…" : t;
  }, [data]);

  return (
    <main className="max-w-4xl mx-auto p-6 space-y-6">
      <header className="space-y-1">
        <h1 className="text-xl font-semibold">Job {params.id}</h1>
        <p className="text-sm text-neutral-600">
          Status: <span className="font-mono">{data?.job?.status ?? "loading"}</span>
        </p>
        {data?.job?.error ? <p className="text-sm text-red-600">{data.job.error}</p> : null}
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
      </header>

      <JobRunner jobId={params.id} autoRun={autoRun} onDone={() => load().catch(() => {})} />

      {autoRun ? (
        <p className="text-xs text-neutral-500">Auto-run enabled via query param (?run=1). Running now…</p>
      ) : null}

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border rounded-lg p-4">
          <h2 className="font-medium">Transcript (preview)</h2>
          <pre className="text-xs mt-2 bg-neutral-50 p-3 rounded overflow-auto max-h-64">{transcriptPreview}</pre>
        </div>
        <div className="border rounded-lg p-4">
          <h2 className="font-medium">Analysis (JSON)</h2>
          <pre className="text-xs mt-2 bg-neutral-50 p-3 rounded overflow-auto max-h-64">
            {data?.analysis?.analysis_json ? JSON.stringify(data.analysis.analysis_json, null, 2) : "(none)"}
          </pre>
        </div>
        <div className="border rounded-lg p-4 md:col-span-2">
          <h2 className="font-medium">Hytopia Spec (markdown)</h2>
          <pre className="text-xs mt-2 bg-neutral-50 p-3 rounded overflow-auto max-h-96">{data?.spec?.spec_markdown ?? "(none)"}</pre>
        </div>
        <div className="border rounded-lg p-4 md:col-span-2">
          <h2 className="font-medium">Cursor Prompt Packs</h2>
          <div className="space-y-3 mt-2">
            {(data?.promptPacks ?? []).length ? (
              (data?.promptPacks ?? []).map((p) => (
                <details key={p.id} className="border rounded p-3">
                  <summary className="cursor-pointer font-mono text-sm">{p.phase}: {p.title}</summary>
                  <pre className="text-xs mt-2 bg-neutral-50 p-3 rounded overflow-auto max-h-96">{p.prompts_markdown}</pre>
                </details>
              ))
            ) : (
              <p className="text-sm text-neutral-600">(none)</p>
            )}
          </div>
        </div>
      </section>

      <div className="text-xs text-neutral-500">
        Tip: refresh after running steps to see updated data.
      </div>
    </main>
  );
}
