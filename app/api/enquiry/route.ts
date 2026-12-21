import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "node:crypto";
import { connect, hasDb, model } from "@/lib/db";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(30).optional().default(""),
  type: z.string().trim().max(60).optional().default("Other"),
  company: z.string().trim().max(120).optional().default(""),
  budget: z.string().trim().max(40).optional().default(""),
  timeline: z.string().trim().max(40).optional().default(""),
  message: z.string().trim().min(20).max(2000),
  consent: z.literal("yes"),
  website: z.string().max(0).optional().default(""), // honeypot
  elapsed: z.number().optional().default(0),
});

// Simple per-instance rate limit (5 / hour / IP). Swap for Upstash Redis in production for multi-instance accuracy.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now(), hour = 3600_000;
  const arr = (hits.get(ip) ?? []).filter((t) => now - t < hour);
  arr.push(now); hits.set(ip, arr);
  return arr.length > 5;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) return new NextResponse("Too many requests, try again later.", { status: 429 });

  let data: z.infer<typeof schema>;
  try {
    data = schema.parse(await req.json());
  } catch {
    return new NextResponse("Invalid form data", { status: 400 });
  }
  if (data.website || data.elapsed < 3000) return NextResponse.json({ ok: true }); // silently drop bots

  const { website, elapsed, consent, ...doc } = data;
  const record = { ...doc, status: "new", ipHash: crypto.createHash("sha256").update(ip + (process.env.AUTH_SECRET ?? "")).digest("hex").slice(0, 16), userAgent: req.headers.get("user-agent")?.slice(0, 200) };

  if (hasDb) {
    await connect();
    await model("enquiries").create(record);
  } else {
    console.log("[enquiry] (no MONGODB_URI, not stored)", record);
  }

  if (process.env.RESEND_API_KEY && process.env.ENQUIRY_TO_EMAIL) {
    try {
      const { Resend } = await import("resend");
      const resend = new Resend(process.env.RESEND_API_KEY);
      const from = process.env.ENQUIRY_FROM_EMAIL || "Portfolio <onboarding@resend.dev>";
      const rows = Object.entries(doc).filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#666">${k}</td><td>${String(v).replace(/</g, "&lt;")}</td></tr>`).join("");
      await resend.emails.send({ from, to: process.env.ENQUIRY_TO_EMAIL, replyTo: doc.email, subject: `New enquiry: ${doc.type} from ${doc.name}`, html: `<table>${rows}</table>` });
      await resend.emails.send({ from, to: doc.email, subject: "Got your message", text: `Hi ${doc.name},\n\nThanks for reaching out. I usually reply within 24–48 hours.\n\nSanjay T` });
    } catch (e) {
      console.error("[enquiry] email failed", e);
    }
  }
  return NextResponse.json({ ok: true });
}
