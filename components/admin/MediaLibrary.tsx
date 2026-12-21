"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { uploadFile, uploadMany } from "./upload";
import type { MediaFile, Usage } from "@/lib/mediaLibrary";

type Listing = { mode: "r2" | "local"; files: MediaFile[]; totals: { files: number; bytes: number; unused: number } };
type Job = { name: string; size: number; progress: number; error?: string; done?: boolean };

const FOLDERS = ["library", "projects", "photos", "videos", "certifications", "reports", "settings"];
const FILTERS = ["all", "unused", "image", "video", "pdf"] as const;
const mb = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

/** Smallest generated WebP for thumbnails, so the grid never loads 5 MB originals. */
function thumbUrl(f: MediaFile) {
  const v = f.variants.filter((x) => x.key.endsWith(".webp")).sort((a, b) => a.size - b.size)[0];
  return v ? f.url.replace(f.key, v.key) : f.url;
}
const usageHref = (u: Usage) =>
  u.collection === "settings" ? "/admin/settings" : u.id && u.collection !== "code" && u.collection !== "seed" ? `/admin/${u.collection}/${u.id}` : null;

export default function MediaLibrary() {
  const [data, setData] = useState<Listing | null>(null);
  const [err, setErr] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [q, setQ] = useState("");
  const [folder, setFolder] = useState("library");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [over, setOver] = useState(false);
  const [copied, setCopied] = useState("");
  const [msg, setMsg] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const r = await fetch("/api/admin/media", { cache: "no-store" });
    if (!r.ok) { setErr(await r.text()); return; }
    setData(await r.json()); setErr("");
  }, []);
  useEffect(() => { load(); }, [load]);

  const shown = useMemo(() => (data?.files ?? []).filter((f) =>
    (filter === "all" || (filter === "unused" ? !f.usedIn.length : f.type === filter)) &&
    f.key.toLowerCase().includes(q.toLowerCase())), [data, filter, q]);

  async function upload(list: FileList | File[]) {
    const files = Array.from(list);
    if (!files.length) return;
    const start = jobs.length;
    setJobs((j) => [...j, ...files.map((f) => ({ name: f.name, size: f.size, progress: 0 }))]);
    await uploadMany(files, (f, onProgress) => uploadFile(f, { folder, onProgress }), (i, s) =>
      setJobs((j) => j.map((x, k) => (k === start + i ? { ...x, progress: s.progress, error: s.error, done: !!s.done } : x))));
    load();
  }

  async function remove(keys: string[]) {
    if (!keys.length) return;
    if (!confirm(`Delete ${keys.length} file(s) and their generated variants? This can't be undone.`)) return;
    const r = await fetch("/api/admin/media", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ keys }) });
    const out = await r.json().catch(() => ({ deleted: [], refused: [] }));
    setMsg(`Deleted ${out.deleted.length}.${out.refused.length ? ` Kept ${out.refused.length}: ${out.refused.map((x: any) => `${x.key.split("/").pop()} (${x.reason})`).join(", ")}` : ""}`);
    setSelected(new Set());
    load();
  }

  async function copy(url: string) {
    const abs = url.startsWith("/") ? location.origin + url : url;
    await navigator.clipboard.writeText(abs);
    setCopied(url); setTimeout(() => setCopied(""), 1500);
  }

  const toggle = (k: string) => setSelected((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Storage · {data?.mode === "r2" ? "Cloudflare R2" : "local (dev)"}</p>
          <h1 className="display text-5xl">Media</h1>
          {data && <p className="mt-2 mono text-muted">{data.totals.files} files · {mb(data.totals.bytes)} incl. variants · {data.totals.unused} unused</p>}
        </div>
      </div>

      {/* Drop zone: also a keyboard-operable button */}
      <div
        role="button" tabIndex={0} aria-label="Upload files: drop them here or press Enter to choose"
        onClick={() => input.current?.click()}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.current?.click(); } }}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); upload(e.dataTransfer.files); }}
        className={`grid cursor-pointer place-items-center gap-2 border-2 border-dashed p-10 text-center transition-colors ${over ? "border-accent bg-accent/5" : "hairline hover:border-paper/40"}`}
      >
        <p className="font-medium">Drop files here, or click to choose</p>
        <p className="mono text-muted">Images get AVIF/WebP variants automatically · videos up to 2 GB · PDFs</p>
        <label className="mt-2 flex items-center gap-2 text-sm" onClick={(e) => e.stopPropagation()}>
          Folder
          <select value={folder} onChange={(e) => setFolder(e.target.value)} className="admin-input w-auto py-1">
            {FOLDERS.map((f) => <option key={f}>{f}</option>)}
          </select>
        </label>
        <input ref={input} type="file" multiple className="sr-only" onChange={(e) => { if (e.target.files) upload(e.target.files); e.target.value = ""; }} />
      </div>

      {jobs.length > 0 && (
        <ul className="space-y-2" aria-live="polite">
          {jobs.map((j, i) => (
            <li key={i} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 text-sm">
              <span className="truncate">{j.name} <span className="mono text-muted">{mb(j.size)}</span></span>
              <span className={`mono ${j.error ? "text-error" : j.done ? "text-accent" : "text-muted"}`}>{j.error ? j.error : j.done ? "done" : `${Math.round(j.progress * 100)}%`}</span>
              <div className="col-span-2 h-1 bg-line"><div className={`h-full transition-all ${j.error ? "bg-error" : "bg-accent"}`} style={{ width: `${Math.round(j.progress * 100)}%` }} /></div>
            </li>
          ))}
          <li><button type="button" onClick={() => setJobs([])} className="mono text-muted u-link">clear</button></li>
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div role="tablist" aria-label="Filter" className="flex flex-wrap gap-1">
          {FILTERS.map((f) => (
            <button key={f} role="tab" aria-selected={filter === f} onClick={() => setFilter(f)}
              className={`rounded-full border px-3 py-1 mono ${filter === f ? "border-accent text-accent" : "hairline text-muted"}`}>{f}</button>
          ))}
        </div>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search file names…" aria-label="Search file names" className="admin-input max-w-xs" />
        {selected.size > 0 && (
          <button onClick={() => remove([...selected])} className="rounded-full border border-error px-4 py-1.5 text-sm text-error">Delete {selected.size} selected</button>
        )}
      </div>
      {msg && <p className="mono text-muted" role="status">{msg}</p>}
      {err && <p className="border border-error/50 bg-error/10 p-3 text-sm" role="alert">{err}</p>}
      {!data && !err && <p className="mono text-muted">Loading…</p>}

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {shown.map((f) => {
          const unused = !f.usedIn.length;
          return (
            <li key={f.key} className={`flex flex-col border bg-ink-2 ${selected.has(f.key) ? "border-accent" : "hairline"}`}>
              <div className="relative aspect-[4/3] overflow-hidden bg-ink">
                {f.type === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumbUrl(f)} alt="" loading="lazy" decoding="async" className="h-full w-full object-contain" />
                ) : f.type === "video" ? (
                  <video src={f.url} preload="none" muted controls className="h-full w-full object-contain" />
                ) : (
                  <div className="grid h-full place-items-center mono text-muted">{f.type.toUpperCase()}</div>
                )}
                {unused && (
                  <label className="absolute left-2 top-2 flex items-center gap-1.5 rounded-full bg-ink/80 px-2 py-1 mono">
                    <input type="checkbox" checked={selected.has(f.key)} onChange={() => toggle(f.key)} className="accent-[var(--color-accent)]" />
                    <span className="sr-only">Select {f.key}</span>
                  </label>
                )}
              </div>
              <div className="flex flex-1 flex-col gap-2 p-3 text-sm">
                <p className="truncate font-medium" title={f.key}>{f.key.split("/").pop()}</p>
                <p className="mono text-muted">{f.key.split("/").slice(0, -1).join("/")} · {mb(f.size)}{f.variants.length ? ` · ${f.variants.length} variants` : ""}</p>
                <div className="text-xs">
                  {unused ? <span className="text-paper/50">Not used anywhere</span> : (
                    <details>
                      <summary className="cursor-pointer text-accent">Used in {f.usedIn.length} place{f.usedIn.length > 1 ? "s" : ""}</summary>
                      <ul className="mt-1 space-y-0.5">
                        {f.usedIn.map((u, i) => {
                          const href = usageHref(u);
                          return <li key={i} className="truncate">{href ? <Link href={href} className="u-link">{u.title}</Link> : u.title} <span className="mono text-muted">{u.collection}.{u.field}</span></li>;
                        })}
                      </ul>
                    </details>
                  )}
                </div>
                <div className="mt-auto flex gap-3 pt-1">
                  <button onClick={() => copy(f.url)} className="mono u-link">{copied === f.url ? "copied ✓" : "copy URL"}</button>
                  <a href={f.url} target="_blank" rel="noopener" className="mono u-link">open ↗</a>
                  {unused && <button onClick={() => remove([f.key])} className="ml-auto mono text-muted hover:text-error">delete</button>}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {data && !shown.length && <p className="mono text-muted">No files match.</p>}
    </div>
  );
}
