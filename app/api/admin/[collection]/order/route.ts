import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { model } from "@/lib/db";
import { guard, refresh } from "@/lib/adminApi";
import { getDef } from "@/lib/collections";
import { logActivity } from "@/lib/activity";

type Ctx = { params: Promise<{ collection: string }> };

const body = z.object({ ids: z.array(z.string().refine(isValidObjectId)).min(1).max(1000) });

/** Drag-to-reorder: the full list of ids in their new order → order = index + 1, in one bulkWrite. */
export async function PATCH(req: Request, { params }: Ctx) {
  const { collection } = await params;
  const g = await guard(collection); if (g) return g;
  if (getDef(collection)!.singleton) return new NextResponse("Not a list", { status: 400 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return new NextResponse("Invalid ids", { status: 400 });
  const { ids } = parsed.data;
  if (new Set(ids).size !== ids.length) return new NextResponse("Duplicate ids", { status: 400 });

  const r = await model(collection).bulkWrite(ids.map((id, i) => ({ updateOne: { filter: { _id: id }, update: { $set: { order: i + 1 } } } })));
  refresh();
  await logActivity({ action: "reorder", collection, detail: `${r.modifiedCount} of ${ids.length} moved` });
  return NextResponse.json({ ok: true, modified: r.modifiedCount });
}
