import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { COOKIE, SESSION_COOKIE, createSession } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { clientIp, limitedResponse, rateLimit } from "@/lib/ratelimit";
import { currentSessionVersion } from "@/lib/sessionVersion";

const eq = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

export async function POST(req: Request) {
  const ip = clientIp(req);
  const byIp = await rateLimit("login-ip", ip); // 10 / 15 min / IP
  if (!byIp.ok) return limitedResponse(byIp, "Too many attempts. Wait 15 minutes.");

  const { email, password } = await req.json().catch(() => ({}));
  // Also per account (30 / hour), so rotating IPs can't brute-force one password.
  const byEmail = await rateLimit("login-email", String(email ?? "").toLowerCase().slice(0, 160) || "none");
  if (!byEmail.ok) return limitedResponse(byEmail, "Too many attempts for this account. Try again later.");
  const E = process.env.ADMIN_EMAIL, P = process.env.ADMIN_PASSWORD;
  if (!E || !P) return new NextResponse("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env.local", { status: 500 });
  if (!eq(String(email ?? "").toLowerCase(), E.toLowerCase()) || !eq(String(password ?? ""), P)) {
    await logActivity({ action: "login-failed", actor: "anonymous", detail: String(email ?? "").slice(0, 120) });
    return new NextResponse("Wrong email or password", { status: 401 });
  }
  await logActivity({ action: "login", actor: E });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, await createSession(E, await currentSessionVersion()), SESSION_COOKIE);
  return res;
}
