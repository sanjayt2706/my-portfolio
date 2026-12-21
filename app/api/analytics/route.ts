import { createHmac } from "node:crypto";
import { cookies } from "next/headers";
import { z } from "zod";
import { COOKIE, verifySession } from "@/lib/auth";
import { connect, hasDb } from "@/lib/db";
import { clientIp, limitedResponse, rateLimit } from "@/lib/ratelimit";
import { deviceType, EVENTS, isBot, publicPath, SOURCES } from "@/lib/analytics";
import { Analytics } from "@/lib/analyticsDb";

const schema = z.object({
  id: z.string().uuid(),
  visitor: z.string().uuid(),
  session: z.string().uuid(),
  event: z.enum(EVENTS),
  path: z.string().max(110).refine(publicPath),
  source: z.enum(SOURCES),
}).strict();
const empty = () => new Response(null, { status: 204 });

export async function POST(req: Request) {
  // Browsers must send same-origin requests; do not accept cross-site beacons.
  const origin = req.headers.get("origin");
  if (!origin || req.headers.get("sec-fetch-site") === "cross-site") return new Response(null, { status: 403 });
  try {
    if (new URL(origin).host !== new URL(req.url).host && new URL(origin).host !== req.headers.get("host")) return new Response(null, { status: 403 });
  } catch { return new Response(null, { status: 403 }); }
  if (req.headers.get("dnt") === "1" || req.headers.get("sec-gpc") === "1") return empty();
  const ua = req.headers.get("user-agent") ?? "";
  if (!ua || isBot(ua)) return empty();
  // Exclude the portfolio owner while a valid admin login is active.
  if (await verifySession((await cookies()).get(COOKIE)?.value)) return empty();
  if (!hasDb || !process.env.AUTH_SECRET) return new Response(null, { status: 503 });
  const rl = await rateLimit("analytics", clientIp(req));
  if (!rl.ok) return limitedResponse(rl);
  let data: z.infer<typeof schema>;
  try {
    const body = await req.text();
    if (body.length > 2048) return new Response(null, { status: 413 });
    data = schema.parse(JSON.parse(body));
  } catch { return new Response(null, { status: 400 }); }
  const hash = (id: string) => createHmac("sha256", process.env.AUTH_SECRET!).update("portfolio-analytics:" + id).digest("hex");
  const geo = process.env.VERCEL ? req.headers.get("x-vercel-ip-country") : null;
  const country = geo && /^[A-Z]{2}$/.test(geo) ? geo : "Unknown";
  try {
    await connect();
    await Analytics.create({
      _id: data.id, visitor: hash(data.visitor), session: hash(data.session), event: data.event,
      path: data.path.replace(/\/$/, "") || "/", source: data.source, country, device: deviceType(ua),
    });
    return empty();
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return empty(); // duplicate event
    console.error("[analytics] write failed");
    return new Response(null, { status: 503 });
  }
}
