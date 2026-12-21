"use client";
import { useEffect, useState } from "react";

type Row = { label: string; count: number; pageviews?: number };
type Data = {
  days: number; visitors: number; visits: number; pageviews: number; resumeClicks: number;
  contactClicks: number; trackedEnquiries: number; receivedEnquiries: number;
  sources: Row[]; countries: Row[]; devices: Row[]; pages: Row[];
  daily: { date: string; pageviews: number; visits: number }[];
};
const number = (value: number) => value.toLocaleString("en-IN");
const date = (value: string) => new Date(value + "T00:00:00Z").toLocaleDateString("en-IN", { month: "short", day: "numeric", timeZone: "UTC" });
const country = (code: string) => {
  try { return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code; } catch { return code; }
};

function Breakdown({ title, rows, unit, labels = (v: string) => v }: { title: string; rows: Row[]; unit: string; labels?: (v: string) => string }) {
  const max = Math.max(1, ...rows.map(r => r.count));
  return <section className="min-w-0 border hairline p-5">
    <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2"><h2 className="font-display text-xl font-semibold">{title}</h2><span className="mono text-muted">{unit}</span></div>
    {rows.length ? <ul className="space-y-4">
      {rows.map(r => <li key={r.label}>
        <div className="mb-1 flex justify-between gap-3 text-sm"><span className="min-w-0 break-all">{labels(r.label)}</span><span className="mono shrink-0">{number(r.count)}</span></div>
        <div className="h-1 bg-paper/10" aria-hidden><div className="h-full bg-accent" style={{ width: (r.count / max * 100) + "%" }} /></div>
      </li>)}
    </ul> : <p className="text-sm text-muted">No data recorded in this period.</p>}
  </section>;
}

export default function AnalyticsDashboard({ hasDb, origin }: { hasDb: boolean; origin: string }) {
  const [days, setDays] = useState(30);
  const [refresh, setRefresh] = useState(0);
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState("");
  useEffect(() => {
    if (!hasDb) { setLoading(false); return; }
    const controller = new AbortController();
    setLoading(true); setError(""); setData(null);
    fetch("/api/admin/analytics?days=" + days, { cache: "no-store", signal: controller.signal })
      .then(async r => {
        if (!r.ok) throw new Error(r.status === 401 ? "Your login expired. Sign in again." : "Could not load traffic. Check your database and try again.");
        return r.json() as Promise<Data>;
      })
      .then(setData)
      .catch(e => { if (!controller.signal.aborted) setError(String(e.message)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [hasDb, days, refresh]);

  const metrics = data ? [
    ["Unique browsers", data.visitors], ["Visits", data.visits], ["Page views", data.pageviews],
    ["Resume link clicks", data.resumeClicks], ["Contact clicks", data.contactClicks], ["Enquiries received", data.receivedEnquiries],
  ] as const : [];
  const max = Math.max(1, ...(data?.daily.map(d => d.pageviews) ?? []));
  const links = ["instagram", "linkedin", "github", "leetcode", "resume", "whatsapp", "email"];
  async function copy(source: string, url: string) {
    try { await navigator.clipboard.writeText(url); setCopied(source); } catch { setCopied(""); }
  }
  return <div className="min-w-0 space-y-8">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="eyebrow">Traffic</p><h1 className="display text-5xl">Analytics</h1></div>
      <div className="flex flex-wrap items-center gap-2">
        {[7, 30, 90].map(n => <button key={n} aria-pressed={days === n} onClick={() => setDays(n)} className={`rounded-full border px-4 py-2 text-sm ${days === n ? "border-accent bg-accent text-ink" : "hairline hover:border-accent"}`}>{n} days</button>)}
        <button onClick={() => setRefresh(v => v + 1)} className="rounded-full border hairline px-4 py-2 text-sm hover:border-accent">Refresh</button>
      </div>
    </div>
    {!hasDb && <p className="border hairline p-5 text-sm">Configure MongoDB to start collecting traffic.</p>}
    {loading && <p role="status" className="mono text-muted">Loading traffic...</p>}
    {error && <p role="alert" className="border border-error p-4 text-sm text-error">{error}</p>}
    {data && <>
      <div className="grid grid-cols-2 gap-px bg-line xl:grid-cols-3">
        {metrics.map(([label, value]) => <div key={label} className="min-w-0 bg-ink p-4 md:p-5"><p className="text-sm text-muted">{label}</p><p className="display mt-2 text-4xl md:text-5xl">{number(value)}</p></div>)}
      </div>
      <section className="border hairline p-4 md:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="font-display text-xl font-semibold">Page views over time</h2><span className="mono text-muted">Daily / IST</span></div>
        <div className="mt-6 flex h-48 items-end gap-px border-b hairline sm:gap-1" role="img" aria-label={`Daily page views, ${number(data.pageviews)} total over ${days} days`}>
          {data.daily.map(d => <div key={d.date} className="flex h-full min-w-0 flex-1 items-end" title={`${date(d.date)}: ${d.pageviews} page views, ${d.visits} visits`}><div className="w-full bg-accent/80" style={{height: (d.pageviews / max * 100) + "%"}} /></div>)}
        </div>
        <div className="mt-2 flex justify-between mono text-muted"><span>{date(data.daily[0].date)}</span><span>{date(data.daily[data.daily.length - 1].date)}</span></div>
        <details className="mt-5 border-t hairline pt-3 text-sm">
          <summary className="cursor-pointer text-muted">Daily data</summary>
          <div className="mt-4 max-h-64 overflow-auto"><table className="w-full text-left"><thead><tr className="border-b hairline"><th className="py-2">Date</th><th className="py-2 text-right">Visits</th><th className="py-2 text-right">Page views</th></tr></thead><tbody>{data.daily.map(d => <tr key={d.date} className="border-b hairline"><td className="py-2">{date(d.date)}</td><td className="py-2 text-right">{number(d.visits)}</td><td className="py-2 text-right">{number(d.pageviews)}</td></tr>)}</tbody></table></div>
        </details>
      </section>
      {!data.pageviews && <p className="border hairline p-4 text-sm text-muted">No visits yet. After deployment, open the public site in a private window while signed out (and analytics enabled), then refresh this dashboard.</p>}
      <div className="grid gap-5 lg:grid-cols-2">
        <Breakdown title="Traffic sources" rows={data.sources} unit="Visits" />
        <Breakdown title="Popular pages" rows={data.pages} unit="Page views" />
        <Breakdown title="Visitor countries" rows={data.countries} unit="Visits" labels={country} />
        <Breakdown title="Devices" rows={data.devices} unit="Visits" />
      </div>
      <p className="text-sm text-muted">Unique browsers are estimates, not individual people. Visits use 30 minutes of inactivity; one browser can make multiple visits. Resume clicks measure link opens, not completed downloads. {number(data.trackedEnquiries)} enquiry success events were tracked; received enquiries are counted separately in your inbox database. Bots, opted-out browsers and signed-in admins are excluded where detectable. Data expires after 90 days.</p>
    </>}
    <section className="border hairline p-5">
      <h2 className="font-display text-xl font-semibold">Platform tracking links</h2>
      <p className="mt-2 text-sm text-muted">Use these in your profiles or resume to identify the source even if an app hides its referrer.</p>
      <ul className="mt-4 divide-y divide-paper/10">
        {links.map(source => {
          const url = origin + "/?utm_source=" + source;
          return <li key={source} className="flex flex-wrap items-center gap-3 py-3"><div className="min-w-0 flex-1"><p className="capitalize">{source}</p><p className="break-all text-sm text-muted">{url}</p></div><button onClick={() => copy(source, url)} className="rounded-full border hairline px-4 py-2 text-sm hover:border-accent">{copied === source ? "Copied" : "Copy"}</button></li>;
        })}
      </ul>
      <span className="sr-only" aria-live="polite">{copied ? copied + " link copied" : ""}</span>
    </section>
  </div>;
}
