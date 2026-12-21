import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/guard";
import { getObject, hasR2, publicUrl, putObject } from "@/lib/storage";
import { makeVariants, RASTER, stripMetadata } from "@/lib/images";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_BYTES = 50 * 1024 * 1024;
// Keys come from safeKey(): folder/<base36>-<name>.<ext>. No "..", no leading slash.
const body = z.object({
  key: z.string().max(300).regex(/^[a-z0-9\-_/]+\/[a-z0-9]+-[a-z0-9.\-_]+$/).refine((k) => !k.includes("..") && RASTER.test(k)),
  strip: z.boolean().optional().default(false),
});

const contentTypeFor = (k: string) => (/\.png$/i.test(k) ? "image/png" : /\.webp$/i.test(k) ? "image/webp" : /\.avif$/i.test(k) ? "image/avif" : "image/jpeg");

/** After the browser PUTs an image to R2: fetch it, make AVIF/WebP variants + blur, return the ImageValue. */
export async function POST(req: Request) {
  try { await requireAdmin(); } catch (r) { return r as Response; }
  if (!hasR2) return new NextResponse("R2 is not configured", { status: 503 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return new NextResponse("Invalid key", { status: 400 });

  const { key, strip } = parsed.data;
  try {
    let original = await getObject(key);
    if (original.length > MAX_BYTES) return new NextResponse("Image too large to process", { status: 413 });
    if (strip) { original = await stripMetadata(original, key); await putObject(key, original, contentTypeFor(key)); }
    const image = await makeVariants(original, key, publicUrl(key), (k, b, t) => putObject(k, b, t));
    return NextResponse.json({ image });
  } catch (e) {
    console.error("[upload/process]", key, e);
    return new NextResponse("Couldn't process image", { status: 500 });
  }
}
