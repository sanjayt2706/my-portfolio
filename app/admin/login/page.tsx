"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Login() {
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr("");
    const fd = Object.fromEntries(new FormData(e.currentTarget));
    const r = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(fd) });
    setBusy(false);
    if (r.ok) router.replace("/admin"); else setErr(await r.text());
  }
  return (
    <main className="grid min-h-screen place-items-center p-6">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 border hairline p-8">
        <p className="eyebrow">Admin</p>
        <h1 className="display text-4xl">Sign in</h1>
        <input name="email" type="email" required placeholder="Email" className="admin-input" autoComplete="username" />
        <input name="password" type="password" required placeholder="Password" className="admin-input" autoComplete="current-password" />
        {err && <p className="text-sm text-error" role="alert">{err}</p>}
        <button disabled={busy} className="h-11 w-full rounded-full bg-accent font-medium text-ink disabled:opacity-60">{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </main>
  );
}
