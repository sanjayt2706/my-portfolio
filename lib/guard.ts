import "server-only";
import { cookies } from "next/headers";
import { COOKIE, verifySession } from "./auth";

/** Server-side check used by every /api/admin route (never trust the UI alone). */
export async function requireAdmin() {
  const token = (await cookies()).get(COOKIE)?.value;
  const session = await verifySession(token);
  if (!session) throw new Response("Unauthorized", { status: 401 });
  return session;
}
