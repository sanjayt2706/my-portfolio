import Link from "next/link";
import { connect, hasDb, model } from "@/lib/db";
import { requireAdminPage } from "@/lib/guard";
import { ACTIVITY } from "@/lib/activity";

export const metadata = { title: "Activity" };
export const dynamic = "force-dynamic";

const ACTIONS = ["create", "update", "delete", "reorder", "upload", "media-delete", "seed", "login", "login-failed", "logout", "signout-all"];
const PAGE = 100;

/** Read-only audit trail: who changed what, when (kept 180 days). */
export default async function ActivityPage({ searchParams }: { searchParams: Promise<{ action?: string; collection?: string; page?: string }> }) {
  await requireAdminPage();
  const sp = await searchParams;
  const action = ACTIONS.includes(sp.action ?? "") ? sp.action : undefined;
  const collection = /^[a-z]{2,30}$/.test(sp.collection ?? "") ? sp.collection : undefined;
  const page = Math.max(0, Number(sp.page) || 0);

  let rows: any[] = [];
  if (hasDb) {
    await connect();
    const filter: Record<string, string> = {};
    if (action) filter.action = action;
    if (collection) filter.collection = collection;
    rows = await model(ACTIVITY).find(filter).sort({ at: -1 }).skip(page * PAGE).limit(PAGE + 1).lean();
  }
  const more = rows.length > PAGE;
  const qs = (o: Record<string, string | number | undefined>) =>
    "?" + new URLSearchParams(Object.entries({ action, collection, ...o }).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => [k, String(v)])).toString();

  return (
    <div className="space-y-8">
      <div><p className="eyebrow">Audit trail · last 180 days</p><h1 className="display text-5xl">Activity</h1></div>
      <nav aria-label="Filter by action" className="flex flex-wrap gap-1">
        <Link href={qs({ action: "", page: "" })} className={`rounded-full border px-3 py-1 mono ${!action ? "border-accent text-accent" : "hairline text-muted"}`}>all</Link>
        {ACTIONS.map((a) => (
          <Link key={a} href={qs({ action: a, page: "" })} className={`rounded-full border px-3 py-1 mono ${action === a ? "border-accent text-accent" : "hairline text-muted"}`}>{a}</Link>
        ))}
      </nav>
      {collection && <p className="mono text-muted">Collection: {collection} · <Link href={qs({ collection: "", page: "" })} className="u-link">clear</Link></p>}

      {!rows.length ? <p className="mono text-muted">{hasDb ? "Nothing logged yet." : "Needs MONGODB_URI."}</p> : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="mono text-muted"><tr className="border-b hairline"><th className="py-2 pr-4">When</th><th className="pr-4">Who</th><th className="pr-4">Action</th><th className="pr-4">What</th><th>Details</th></tr></thead>
            <tbody>
              {rows.slice(0, PAGE).map((r) => (
                <tr key={String(r._id)} className="border-b hairline align-top">
                  <td className="whitespace-nowrap py-2 pr-4 mono text-muted"><time dateTime={new Date(r.at).toISOString()}>{new Date(r.at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</time></td>
                  <td className="pr-4">{r.actor}</td>
                  <td className={`pr-4 mono ${r.action === "login-failed" || r.action.includes("delete") ? "text-error" : r.action === "create" ? "text-accent" : ""}`}>{r.action}</td>
                  <td className="pr-4">
                    {r.collection && <Link href={qs({ collection: r.collection, page: "" })} className="mono u-link">{r.collection}</Link>}
                    {r.title && <> · {r.docId && r.collection && !["settings"].includes(r.collection) ? <Link href={`/admin/${r.collection}/${r.docId}`} className="u-link">{r.title}</Link> : r.title}</>}
                  </td>
                  <td className="mono text-muted">{r.fields?.length ? `fields: ${r.fields.join(", ")}` : r.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="flex gap-4 mono">
        {page > 0 && <Link href={qs({ page: page - 1 })} className="u-link">← newer</Link>}
        {more && <Link href={qs({ page: page + 1 })} className="u-link">older →</Link>}
      </div>
    </div>
  );
}
