import Link from "next/link";
import { COLLECTIONS } from "@/lib/collections";
import { hasDb } from "@/lib/db";
import { hasR2 } from "@/lib/storage";
import LogoutButton, { SignOutEverywhereButton } from "@/components/admin/LogoutButton";
import { requireAdminPage } from "@/lib/guard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage(); // includes the "sign out everywhere" revocation check
  return (
    <div className="min-h-screen md:grid md:grid-cols-[240px_1fr]">
      <aside className="border-b hairline p-5 md:sticky md:top-0 md:h-screen md:border-b-0 md:border-r md:overflow-y-auto">
        <Link href="/admin" className="font-display text-lg font-bold lowercase">sanjay.dev <span className="text-accent">admin</span></Link>
        <nav className="mt-6 flex gap-1 overflow-x-auto md:flex-col">
          <Link href="/admin" className="whitespace-nowrap rounded-md px-3 py-2 text-sm hover:bg-paper/5">Dashboard</Link>
          <Link href="/admin/analytics" className="whitespace-nowrap rounded-md px-3 py-2 text-sm hover:bg-paper/5">Analytics</Link>
          <Link href="/admin/media" className="whitespace-nowrap rounded-md px-3 py-2 text-sm hover:bg-paper/5">Media</Link>
          <Link href="/admin/activity" className="whitespace-nowrap rounded-md px-3 py-2 text-sm hover:bg-paper/5">Activity</Link>
          {COLLECTIONS.map((c) => (
            <Link key={c.key} href={`/admin/${c.key}`} className="whitespace-nowrap rounded-md px-3 py-2 text-sm text-paper/80 hover:bg-paper/5 hover:text-paper">{c.label}</Link>
          ))}
        </nav>
        <div className="mt-6 space-y-2 border-t hairline pt-4 mono text-muted">
          <p>DB: {hasDb ? <span className="text-accent">connected</span> : <span className="text-error">not set</span>}</p>
          <p>Storage: {hasR2 ? <span className="text-accent">R2</span> : "local (dev)"}</p>
          <div className="flex gap-3 pt-2"><Link href="/" target="_blank" className="u-link">View site ↗</Link><LogoutButton /></div>
          <SignOutEverywhereButton />
        </div>
      </aside>
      <div className="p-5 md:p-10">
        {!hasDb && (
          <div className="mb-8 border border-error/50 bg-error/10 p-4 text-sm">
            <strong>Editing is off:</strong> add <code className="mono">MONGODB_URI</code> to <code className="mono">.env.local</code> and restart <code className="mono">npm run dev</code>. The site is currently showing content from <code className="mono">content/seed</code>.
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
