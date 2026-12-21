import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { requireAdmin } from "@/lib/guard";
import { hasR2, presign, safeKey } from "@/lib/storage";
import { makeVariants, RASTER, stripMetadata } from "@/lib/images";
import { logActivity } from "@/lib/activity";

const fmtSize = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export const runtime = "nodejs";
export const maxDuration = 60; // AVIF encoding of a large photo takes a few seconds

const MAX = { image: 50, video: 2048, application: 50 } as Record<string, number>; // MB

const presignBody = z.object({
  filename: z.string().min(1).max(200),
  type: z.string().min(3).max(100),
  size: z.number().int().positive(),
  folder: z.string().max(60).default("uploads"),
});

/**
 * JSON body → presigned R2 URL (production); images are then processed by POST /api/admin/upload/process.
 * multipart body → saved to public/uploads with variants (local dev only).
 */
export async function POST(req: Request) {
  try { await requireAdmin(); } catch (r) { return r as Response; }
  const ct = req.headers.get("content-type") ?? "";

  if (ct.includes("application/json")) {
    const parsed = presignBody.safeParse(await req.json());
    if (!parsed.success) return new NextResponse("Invalid upload request", { status: 400 });
    const { filename, type, size, folder } = parsed.data;
    const kind = type.split("/")[0];
    if (!MAX[kind]) return new NextResponse("File type not allowed", { status: 400 });
    if (size > MAX[kind] * 1024 * 1024) return new NextResponse(`Too large (max ${MAX[kind]} MB)`, { status: 400 });
    if (!hasR2) return NextResponse.json({ mode: "local" });
    const key = safeKey(folder, filename);
    await logActivity({ action: "upload", detail: `${key} (${fmtSize(size)})` });
    return NextResponse.json({ mode: "r2", key, ...(await presign(key, type)) });
  }

  if (process.env.NODE_ENV === "production" && !hasR2) {
    return new NextResponse("Configure Cloudflare R2 env vars to upload in production.", { status: 503 });
  }
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return new NextResponse("No file", { status: 400 });
  const kind = file.type.split("/")[0];
  if (!MAX[kind] || file.size > MAX[kind] * 1024 * 1024) return new NextResponse("File not allowed", { status: 400 });

  const key = safeKey(String(form.get("folder") ?? "uploads"), file.name);
  const dir = path.join(process.cwd(), "public", "uploads");
  const write = async (k: string, body: Buffer) => {
    const dest = path.join(dir, k);
    await fs.mkdir(path.dirname(dest), { recursive: true });
    await fs.writeFile(dest, body);
  };
  let body: Buffer = Buffer.from(await file.arrayBuffer());
  if (form.get("strip") === "1" && kind === "image" && RASTER.test(key)) body = await stripMetadata(body, key);
  await write(key, body);
  const publicUrl = `/uploads/${key}`;
  await logActivity({ action: "upload", detail: `uploads/${key} (${fmtSize(body.length)})` });

  if (kind === "image" && RASTER.test(key)) {
    const image = await makeVariants(body, key, publicUrl, (k, b) => write(k, b));
    return NextResponse.json({ mode: "local", publicUrl, image });
  }
  return NextResponse.json({ mode: "local", publicUrl });
}
