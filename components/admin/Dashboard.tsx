"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { COLLECTIONS } from "@/lib/collections";

type Stats = { counts: Record<string, { total: number; draft: number }>; newEnquiries: number; latest: any[] };

export default function Dashboard({ hasDb }: { hasDb: boolean }) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [msg, setMsg] = useState("");
  const load = () => fetch("/api/admin/stats").then((r) => (r.ok ? r.json() : null)).then(setStats);
  useEffect(() => { if (hasDb) load(); }, [hasDb]);

  async function seed() {
    setMsg("Importing…");
    const r = await fetch("/api/admin/seed", { method: "POST" });
    const j = await r.json().catch(() => ({}));
    setMsg(Object.entries(j).map(([k, v]) => `${k}: ${v}`).join(" · "));
    load();
  }
  const empty = stats && Object.values(stats.counts).every((c) => c.total === 0);

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Overview</p><h1 className="display text-5xl">Dashboard</h1></div>
        <div className="flex flex-wrap gap-2">
          {["projects", "videos", "photos", "certifications"].map((k) => (
            <Link key={k} href={`/admin/${k}/new`} className="rounded-full border hairline px-4 py-2 text-sm hover:border-accent">+ {COLLECTIONS.find((c) => c.key === k)?.singular}</Link>
          ))}
        </div>
      </div>

      {hasDb && (
        <div className={`border p-5 ${empty ? "border-accent" : "hairline"}`}>
          <p className="font-medium">{empty ? "Your database is empty: import your existing content" : "Import seed content"}</p>
          <p className="mt-1 text-sm text-paper/60">Copies everything from <code className="mono">content/seed</code> (resume, projects, certifications, videos, skills…) into MongoDB. Only fills empty collections; never overwrites.</p>
          <button onClick={seed} className="mt-4 rounded-full bg-accent px-5 py-2 text-sm font-medium text-ink">Import seed data</button>
          {msg && <p className="mt-3 mono text-muted">{msg}</p>}
        </div>
      )}

      <div className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/admin/analytics" className="bg-ink p-5 hover:bg-ink-2">
          <p className="eyebrow">Site traffic</p>
          <p className="display mt-2 text-3xl">Analytics</p>
          <p className="mt-2 text-sm text-muted">Visits, referrers, pages and conversions</p>
        </Link>
        <Link href="/admin/enquiries" className="bg-ink p-5 hover:bg-ink-2">
          <p className="eyebrow">New enquiries</p>
          <p className="display mt-2 text-5xl text-accent">{stats?.newEnquiries ?? "–"}</p>
        </Link>
        {COLLECTIONS.filter((c) => !c.singleton && c.key !== "enquiries").map((c) => (
          <Link key={c.key} href={`/admin/${c.key}`} className="bg-ink p-5 hover:bg-ink-2">
            <p className="eyebrow">{c.label}</p>
            <p className="display mt-2 text-5xl">{stats?.counts[c.key]?.total ?? "–"}</p>
            {!!stats?.counts[c.key]?.draft && <p className="mono text-muted">{stats.counts[c.key].draft} draft</p>}
          </Link>
        ))}
      </div>

      <div>
        <p className="eyebrow mb-3">Latest enquiries</p>
        <ul className="border-t hairline">
          {(stats?.latest ?? []).map((e) => (
            <li key={e._id} className="border-b hairline">
              <Link href={`/admin/enquiries/${e._id}`} className="flex flex-wrap items-center justify-between gap-3 py-3 hover:text-accent">
                <span>{e.name} · <span className="text-paper/60">{e.type}</span></span>
                <span className="mono text-muted">{e.status} · {new Date(e.createdAt).toLocaleDateString("en-IN")}</span>
              </Link>
            </li>
          ))}
          {stats && !stats.latest.length && <li className="py-3 mono text-muted">No enquiries yet.</li>}
        </ul>
      </div>
    </div>
  );
}
