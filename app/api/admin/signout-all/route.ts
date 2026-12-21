import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/guard";
import { COOKIE } from "@/lib/auth";
import { bumpSessionVersion } from "@/lib/sessionVersion";
import { logActivity } from "@/lib/activity";

/** Invalidate every admin session on every device (including this one). */
export async function POST() {
  try { await requireAdmin(); } catch (r) { return r as Response; }
  const version = await bumpSessionVersion();
  await logActivity({ action: "signout-all", detail: `session version → ${version}` });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
