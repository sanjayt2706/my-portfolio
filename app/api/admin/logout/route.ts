import { NextResponse } from "next/server";
import { COOKIE } from "@/lib/auth";
import { logActivity } from "@/lib/activity";

export async function POST() {
  await logActivity({ action: "logout" });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
