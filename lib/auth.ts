// JWT admin sessions. Edge-safe (used by middleware): no DB access here.
// Revocation ("sign out everywhere") is checked server-side in lib/guard.ts via the `ver` claim.
import { SignJWT, jwtVerify, type JWTPayload } from "jose";

export const COOKIE = "admin_session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

/** httpOnly: no JS access · secure in production · strict: never sent on cross-site requests. */
export const SESSION_COOKIE = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
  maxAge: MAX_AGE,
};

const DEV_SECRET = "dev-only-secret-change-me-dev-only-secret";
function secret() {
  const s = process.env.AUTH_SECRET;
  if (process.env.NODE_ENV === "production" && (!s || s.length < 32)) {
    // Fail closed: a missing/weak secret would let anyone forge an admin token.
    throw new Error("AUTH_SECRET must be set (32+ chars) in production");
  }
  return new TextEncoder().encode(s || DEV_SECRET);
}

export type Session = JWTPayload & { email: string; role: "admin"; ver: number };

export async function createSession(email: string, ver: number) {
  return new SignJWT({ email, role: "admin", ver })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
}

/** Signature + expiry only. Callers on the server must also check `ver` (requireAdmin does). */
export async function verifySession(token?: string | null): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    return payload.role === "admin" && typeof payload.email === "string" ? (payload as Session) : null;
  } catch {
    return null;
  }
}
