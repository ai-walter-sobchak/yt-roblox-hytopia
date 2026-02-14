"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  jobId: string;
  autoRun?: boolean;
  onDone?: () => void;
};

export function JobRunner({ jobId, autoRun, onDone }: Props) {
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const autoRanRef = useRef(false);

  async function run(step: string, path: string) {
    setLog((l) => [...l, `→ ${step}`]);
    const res = await fetch(path, { method: "POST" });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error ?? `Failed: ${step}`);
    setLog((l) => [...l, `✓ ${step}`]);
  }

  async function runAll() {
    setBusy(true);
    setLog([]);
    try {
      await run("Ingest transcript", `/api/jobs/${jobId}/ingest`);
      await run("Analyze mechanics", `/api/jobs/${jobId}/analyze`);
      await run("Synthesize Hytopia spec", `/api/jobs/${jobId}/synthesize`);
      await run("Generate Cursor prompt packs", `/api/jobs/${jobId}/prompts`);
      setLog((l) => [...l, "✓ Done"]);
      onDone?.();
    } catch (e: any) {
      setLog((l) => [...l, `✗ ${String(e?.message ?? e)}`]);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!autoRun) return;
    if (autoRanRef.current) return;
    autoRanRef.current = true;
    runAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRun, jobId]);

  return (
    <div className="border rounded-lg p-4 space-y-3">
      <div className="flex flex-wrap gap-2">
        <button disabled={busy} className="px-3 py-2 rounded bg-black text-white" onClick={runAll}>
          {busy ? "Running…" : "Run All"}
        </button>
        <button disabled={busy} className="px-3 py-2 rounded border" onClick={() => setLog([])}>
          Clear log
        </button>
      </div>
      <pre className="text-xs bg-neutral-50 p-3 rounded overflow-auto max-h-48">
        {log.join("\n") || "(no output yet)"}
      </pre>
    </div>
  );
}
