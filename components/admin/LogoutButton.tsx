"use client";

export default function LogoutButton() {
  return <button onClick={async () => { await fetch("/api/admin/logout", { method: "POST" }); location.href = "/admin/login"; }} className="u-link">Sign out</button>;
}

/** Revokes every session, on every device. Confirmed first because it signs this device out too. */
export function SignOutEverywhereButton() {
  async function run() {
    if (!confirm("Sign out of the admin on every device, including this one?")) return;
    const r = await fetch("/api/admin/signout-all", { method: "POST" });
    if (!r.ok) { alert(`Couldn't sign out everywhere: ${await r.text()}`); return; }
    location.href = "/admin/login";
  }
  return <button onClick={run} className="u-link text-left hover:text-error">Sign out everywhere</button>;
}
