import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/guard";
import { refresh } from "@/lib/adminApi";
import { logActivity } from "@/lib/activity";
import { deleteMedia, isSafeKey, listMedia, storageMode } from "@/lib/mediaLibrary";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** All stored files (variants grouped under originals) + where each is used. */
export async function GET() {
  try { await requireAdmin(); } catch (r) { return r as Response; }
  const files = await listMedia();
  return NextResponse.json({
    mode: storageMode(),
    files,
    totals: { files: files.length, bytes: files.reduce((n, f) => n + f.size + f.variants.reduce((m, v) => m + v.size, 0), 0), unused: files.filter((f) => !f.usedIn.length).length },
  });
}

const body = z.object({ keys: z.array(z.string().max(400).refine(isSafeKey)).min(1).max(500) });

/** Delete unused files (+ their variants). Files in use are refused server-side. */
export async function DELETE(req: Request) {
  try { await requireAdmin(); } catch (r) { return r as Response; }
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return new NextResponse("Invalid keys", { status: 400 });
  const result = await deleteMedia(parsed.data.keys);
  if (result.deleted.length) {
    refresh();
    await logActivity({ action: "media-delete", detail: `${result.deleted.length} file(s): ${result.deleted.slice(0, 5).join(", ")}` });
  }
  return NextResponse.json(result, { status: result.deleted.length || !result.refused.length ? 200 : 409 });
}
