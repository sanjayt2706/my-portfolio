import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { model } from "@/lib/db";
import { clean, guard, refresh } from "@/lib/adminApi";
import { getDef } from "@/lib/collections";
import { logActivity, titleOf } from "@/lib/activity";

type Ctx = { params: Promise<{ collection: string; id: string }> };

export async function GET(_: Request, { params }: Ctx) {
  const { collection, id } = await params;
  const g = await guard(collection); if (g) return g;
  if (!isValidObjectId(id)) return new NextResponse("Bad id", { status: 400 });
  const doc = await model(collection).findById(id).lean();
  return doc ? NextResponse.json(doc) : new NextResponse("Not found", { status: 404 });
}

export async function PUT(req: Request, { params }: Ctx) {
  const { collection, id } = await params;
  const g = await guard(collection); if (g) return g;
  if (!isValidObjectId(id)) return new NextResponse("Bad id", { status: 400 });
  const data = clean(collection, await req.json());
  const doc = await model(collection).findByIdAndUpdate(id, { $set: data }, { new: true }).lean();
  if (!doc) return new NextResponse("Not found", { status: 404 });
  refresh();
  await logActivity({ action: "update", collection, docId: id, title: titleOf(doc as any, getDef(collection)!.titleField), fields: Object.keys(data) });
  return NextResponse.json(doc);
}

/** Soft delete (kept 30 days in DB with deletedAt; restore by unsetting it in Atlas). */
export async function DELETE(_: Request, { params }: Ctx) {
  const { collection, id } = await params;
  const g = await guard(collection); if (g) return g;
  if (!isValidObjectId(id)) return new NextResponse("Bad id", { status: 400 });
  const doc = await model(collection).findByIdAndUpdate(id, { $set: { deletedAt: new Date() } }).lean();
  refresh();
  await logActivity({ action: "delete", collection, docId: id, title: titleOf(doc as any, getDef(collection)!.titleField) });
  return NextResponse.json({ ok: true });
}
