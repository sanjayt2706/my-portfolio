import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, verifySession, type Session } from "./auth";
import { currentSessionVersion } from "./sessionVersion";

/**
 * Full session check: signature + expiry (also done at the edge by middleware) AND the
 * revocation counter, which only the server can read. Tokens minted before the last
 * "sign out everywhere" carry an older `ver` and are rejected here.
 */
async function session(): Promise<Session | null> {
  const s = await verifySession((await cookies()).get(COOKIE)?.value);
  if (!s) return null;
  return (s.ver ?? 0) === (await currentSessionVersion()) ? s : null;
}

/** For /api/admin routes: throws a 401 Response (never trust the UI alone). */
export async function requireAdmin() {
  const s = await session();
  if (!s) throw new Response("Unauthorized", { status: 401 });
  return s;
}

/** For admin pages/layouts: redirects to the login page instead. */
export async function requireAdminPage() {
  const s = await session();
  if (!s) redirect("/admin/login");
  return s;
}
