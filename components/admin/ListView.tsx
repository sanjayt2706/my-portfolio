"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getDef } from "@/lib/collections";
import { isVideo } from "@/lib/utils";
import { imgSrc } from "@/lib/media";
import SortableList from "./SortableList";
import BulkPhotos from "./BulkPhotos";

export default function ListView({ collection }: { collection: string }) {
  const def = getDef(collection)!;
  const [rows, setRows] = useState<any[] | null>(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");

  const load = async () => {
    const r = await fetch(`/api/admin/${collection}`);
    if (!r.ok) { setErr(await r.text()); setRows([]); return; }
    setRows(await r.json());
  };
  useEffect(() => { load(); }, [collection]); // eslint-disable-line react-hooks/exhaustive-deps

  const shown = useMemo(() => (rows ?? []).filter((r) =>
    (status === "all" || (r.status ?? "published") === status) &&
    JSON.stringify(r).toLowerCase().includes(q.toLowerCase())), [rows, q, status]);

  // Reordering only makes sense on the full, unfiltered list (a filtered order is ambiguous).
  const filtered = q !== "" || status !== "all";
  const canReorder = !filtered && collection !== "enquiries";
  const [saving, setSaving] = useState(false);
  async function reorder(next: any[]) {
    setRows(next); // optimistic
    setSaving(true);
    const r = await fetch(`/api/admin/${collection}/order`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: next.map((x) => x._id) }) });
    setSaving(false);
    if (!r.ok) { setErr(`Couldn't save the new order: ${await r.text()}`); load(); }
  }
  async function toggle(r: any, field: "featured" | "status") {
    const val = field === "featured" ? !r.featured : (r.status === "draft" ? "published" : "draft");
    await fetch(`/api/admin/${collection}/${r._id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ [field]: val }) });
    load();
  }
  async function remove(r: any) {
    if (!confirm(`Move "${r[def.titleField] ?? "this item"}" to trash?`)) return;
    await fetch(`/api/admin/${collection}/${r._id}`, { method: "DELETE" });
    load();
  }
  function exportCsv() {
    const keys = def.fields.map((f) => f.name).concat("createdAt");
    const csv = [keys.join(","), ...shown.map((r) => keys.map((k) => `"${String(Array.isArray(r[k]) ? r[k].join("; ") : r[k] ?? "").replace(/"/g, '""')}"`).join(","))].join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = `${collection}.csv`; a.click();
  }
  const hasStatus = def.fields.some((f) => f.name === "status");
  const hasFeatured = def.fields.some((f) => f.name === "featured");

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Collection</p><h1 className="display text-5xl">{def.label}</h1></div>
        <div className="flex gap-2">
          {collection === "enquiries" && <button onClick={exportCsv} className="rounded-full border hairline px-4 py-2 text-sm">Export CSV</button>}
          {collection !== "enquiries" && <Link href={`/admin/${collection}/new`} className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-ink">+ New {def.singular}</Link>}
        </div>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="admin-input max-w-xs" />
        {hasStatus && (
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="admin-input w-auto">
            <option value="all">All</option>
            {def.fields.find((f) => f.name === "status")!.options!.map((o) => <option key={o}>{o}</option>)}
          </select>
        )}
      </div>
      {collection === "photos" && <BulkPhotos onDone={load} />}
      {err && <p className="mb-4 text-sm text-error">{err}</p>}
      {rows === null ? <p className="mono text-muted">Loading…</p> : (
        <>
          <p className="mb-2 mono text-muted" aria-live="polite">
            {saving ? "Saving order…" : canReorder ? "Drag ⠿ (or focus it and press Space, then arrow keys) to reorder." : collection !== "enquiries" ? "Clear search and filters to reorder." : ""}
          </p>
          <SortableList
            items={shown}
            getId={(r) => r._id}
            getLabel={(r) => String(r[def.titleField] || "untitled")}
            onReorder={reorder}
            disabled={!canReorder}
            className="border-t hairline"
            render={(r, handle) => {
              const thumb = def.thumbField ? r[def.thumbField] : "";
              return (
                <div className="flex flex-wrap items-center gap-4 border-b hairline bg-ink py-3">
                  <div className="w-8 shrink-0 text-center">{handle}</div>
                  <div className="h-12 w-16 shrink-0 overflow-hidden bg-ink-2">
                    {thumb && (isVideo(imgSrc(thumb)) ? <video src={imgSrc(thumb)} muted preload="metadata" className="h-full w-full object-cover" /> :
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={imgSrc(thumb)} alt="" loading="lazy" className="h-full w-full object-cover" />)}
                  </div>
                  <Link href={`/admin/${collection}/${r._id}`} className="min-w-0 flex-1 hover:text-accent">
                    <p className="truncate font-medium">{r[def.titleField] || "(untitled)"}</p>
                    <p className="truncate mono text-muted">{def.subtitleField ? r[def.subtitleField] : ""}{collection === "enquiries" && r.createdAt ? ` · ${new Date(r.createdAt).toLocaleString("en-IN")}` : ""}</p>
                  </Link>
                  {hasFeatured && <button onClick={() => toggle(r, "featured")} className={`rounded-full border px-3 py-1 mono ${r.featured ? "border-accent text-accent" : "hairline text-muted"}`}>★ {r.featured ? "Featured" : "Feature"}</button>}
                  {hasStatus && (
                    <button onClick={() => collection !== "enquiries" && toggle(r, "status")} className={`rounded-full border px-3 py-1 mono ${r.status === "draft" || r.status === "new" ? "border-paper/40" : "hairline text-muted"}`}>{r.status ?? "published"}</button>
                  )}
                  <button onClick={() => remove(r)} className="mono text-muted hover:text-error">Delete</button>
                </div>
              );
            }}
          />
          {!shown.length && <p className="py-6 mono text-muted">Nothing here yet.</p>}
        </>
      )}
    </div>
  );
}
