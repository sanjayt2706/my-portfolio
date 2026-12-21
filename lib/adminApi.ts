import "server-only";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "./guard";
import { connect, hasDb } from "./db";
import { getDef } from "./collections";
import { imageField, imageList } from "./media";
import { normalizeSections } from "./home";

export async function guard(collection?: string) {
  try {
    await requireAdmin();
  } catch (r) {
    return r as Response;
  }
  if (collection && !getDef(collection)) return new NextResponse("Unknown collection", { status: 404 });
  if (!hasDb) return new NextResponse("MONGODB_URI is not set. Add it to .env.local to enable editing.", { status: 503 });
  await connect();
  return null;
}

/** Keep only fields defined for the collection, with light type coercion. */
export function clean(collection: string, body: Record<string, unknown>) {
  const def = getDef(collection)!;
  const out: Record<string, unknown> = {};
  for (const f of def.fields) {
    if (!(f.name in body)) continue;
    let v = body[f.name];
    if (f.type === "number") v = v === "" || v == null ? null : Number(v);
    else if (f.type === "boolean") v = v === true || v === "true" || v === "on";
    else if (f.type === "tags") v = Array.isArray(v) ? v : String(v ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    else if (f.type === "sections") v = normalizeSections(v);
    else if (f.type === "image") { const p = imageField.safeParse(v ?? ""); v = p.success ? p.data : ""; }
    else if (f.type === "images") v = imageList(v).filter((x) => imageField.safeParse(x).success);
    else if (f.type === "list") v = Array.isArray(v) ? v : String(v ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
    else v = v == null ? "" : String(v).slice(0, 20000);
    out[f.name] = v;
  }
  return out;
}

export function refresh() {
  revalidatePath("/", "layout");
}
