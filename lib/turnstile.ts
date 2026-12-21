import "server-only";
// Cloudflare Turnstile: server-side verification of the token the widget puts in the form.
// Dev without keys: Cloudflare's official always-pass TEST secret. Production without keys: 503.

/** https://developers.cloudflare.com/turnstile/troubleshooting/testing/ */
const TEST_SECRET_PASS = "1x0000000000000000000000000000000AA";

export type TurnstileResult = { ok: true } | { ok: false; status: 403 | 503; reason: string };

export async function verifyTurnstile(token: unknown, ip: string): Promise<TurnstileResult> {
  let secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      console.error("[turnstile] TURNSTILE_SECRET_KEY missing in production: refusing request");
      return { ok: false, status: 503, reason: "not configured" };
    }
    secret = TEST_SECRET_PASS;
  }
  if (typeof token !== "string" || !token || token.length > 2048) return { ok: false, status: 403, reason: "missing token" };

  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip !== "local") body.set("remoteip", ip);
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body, signal: AbortSignal.timeout(8000) });
    const data = (await r.json()) as { success: boolean; "error-codes"?: string[] };
    return data.success ? { ok: true } : { ok: false, status: 403, reason: (data["error-codes"] ?? []).join(",") || "failed" };
  } catch (e) {
    console.error("[turnstile] verify failed", e);
    return { ok: false, status: 503, reason: "verify unavailable" };
  }
}
