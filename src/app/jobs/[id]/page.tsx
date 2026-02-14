"use client";

import { use, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { JobRunner } from "@/components/JobRunner";

type JobView = {
  job: any;
  transcript: any | null;
  analysis: any | null;
  spec: any | null;
  promptPacks: any[];
};

type Tab = "spec" | "packs" | "analysis" | "transcript";

function CodeBlock({ children }: { children: React.ReactNode }) {
  return (
    <pre className="text-xs mt-3 bg-neutral-900 text-neutral-100 p-4 rounded-lg overflow-auto border border-neutral-800 font-mono leading-relaxed">
      {children}
    </pre>
  );
}

function CopyButton({ value }: { value: string }) {
  return (
    <button
      onClick={() => navigator.clipboard.writeText(value)}
      className="text-xs border border-neutral-700 px-2 py-1 rounded hover:bg-neutral-800"
    >
      Copy
    </button>
  );
}

export default function JobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const search = useSearchParams();
  const autoRun = search.get("run") === "1";

  const [data, setData] = useState<JobView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("spec");

  async function load() {
    const res = await fetch(`/api/jobs/${id}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.error ?? "Failed to load");
    setData(json);
  }

  useEffect(() => {
    load().catch((e) => setError(String(e?.message ?? e)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const transcriptPreview = useMemo(() => {
    const t = data?.transcript?.transcript_text as string | undefined;
    if (!t) return "(none)";
    return t.length > 2000 ? t.slice(0, 2000) + "…" : t;
  }, [data]);

  const analysisJson = data?.analysis?.analysis_json
    ? JSON.stringify(data.analysis.analysis_json, null, 2)
    : "(none)";

  const specMarkdown = data?.spec?.spec_markdown ?? "(none)";

  return (
    <main className="max-w-5xl mx-auto p-6 space-y-6 bg-neutral-950 text-neutral-100 min-h-screen">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold">Job {id}</h1>
        <p className="text-sm text-neutral-400">
          Status:{" "}
          <span className="font-mono text-neutral-200">
            {data?.job?.status ?? "loading"}
          </span>
        </p>

        {data?.job?.error && (
          <p className="text-sm text-red-500">{data.job.error}</p>
        )}
        {error && <p className="text-sm text-red-500">{error}</p>}
      </header>

      <div className="border border-neutral-800 rounded-xl p-4 bg-neutral-900">
        <JobRunner
          jobId={id}
          autoRun={autoRun}
          onDone={() => load().catch(() => {})}
        />
        {autoRun && (
          <p className="text-xs text-neutral-500 mt-2">
            Auto-run enabled via query param (?run=1).
          </p>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-neutral-800 pb-2">
        {[
          { key: "spec", label: "Hytopia Spec" },
          { key: "packs", label: "Prompt Packs" },
          { key: "analysis", label: "Analysis JSON" },
          { key: "transcript", label: "Transcript" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as Tab)}
            className={`text-sm px-3 py-1 rounded ${
              tab === t.key
                ? "bg-neutral-800 text-white"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === "spec" && (
        <section className="space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="font-medium">Hytopia Spec (Markdown)</h2>
            <CopyButton value={specMarkdown} />
          </div>
          <CodeBlock>{specMarkdown}</CodeBlock>
        </section>
      )}

      {tab === "packs" && (
        <section className="space-y-4">
          <h2 className="font-medium">Cursor Prompt Packs</h2>
          {(data?.promptPacks ?? []).length ? (
            (data?.promptPacks ?? []).map((p) => (
              <div
                key={p.id}
                className="border border-neutral-800 rounded-xl p-4 bg-neutral-900 space-y-2"
              >
                <div className="flex justify-between items-center">
                  <h3 className="font-mono text-sm">
                    {p.phase}: {p.title}
                  </h3>
                  <CopyButton value={p.prompts_markdown} />
                </div>
                <CodeBlock>{p.prompts_markdown}</CodeBlock>
              </div>
            ))
          ) : (
            <p className="text-sm text-neutral-500">
              No prompt packs generated yet.
            </p>
          )}
        </section>
      )}

      {tab === "analysis" && (
        <section className="space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="font-medium">Analysis JSON</h2>
            <CopyButton value={analysisJson} />
          </div>
          <CodeBlock>{analysisJson}</CodeBlock>
        </section>
      )}

      {tab === "transcript" && (
        <section className="space-y-3">
          <h2 className="font-medium">Transcript Preview</h2>
          <CodeBlock>{transcriptPreview}</CodeBlock>
        </section>
      )}

      <div className="text-xs text-neutral-500">
        Tip: refresh after running steps to see updated data.
      </div>
    </main>
  );
}
