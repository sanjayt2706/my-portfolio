import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { COOKIE, createSession } from "@/lib/auth";
import { logActivity } from "@/lib/activity";

const attempts = new Map<string, number[]>();
const eq = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const list = (attempts.get(ip) ?? []).filter((t) => now - t < 15 * 60_000);
  if (list.length >= 10) return new NextResponse("Too many attempts. Wait 15 minutes.", { status: 429 });
  list.push(now); attempts.set(ip, list);

  const { email, password } = await req.json().catch(() => ({}));
  const E = process.env.ADMIN_EMAIL, P = process.env.ADMIN_PASSWORD;
  if (!E || !P) return new NextResponse("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env.local", { status: 500 });
  if (!eq(String(email ?? "").toLowerCase(), E.toLowerCase()) || !eq(String(password ?? ""), P)) {
    await logActivity({ action: "login-failed", actor: "anonymous", detail: String(email ?? "").slice(0, 120) });
    return new NextResponse("Wrong email or password", { status: 401 });
  }
  attempts.delete(ip);
  await logActivity({ action: "login", actor: E });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, await createSession(E), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
  return res;
}
