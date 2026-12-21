import { NextResponse } from "next/server";
import { model } from "@/lib/db";
import { clean, guard, refresh } from "@/lib/adminApi";
import { getDef } from "@/lib/collections";
import { logActivity, titleOf } from "@/lib/activity";

type Ctx = { params: Promise<{ collection: string }> };

export async function GET(_: Request, { params }: Ctx) {
  const { collection } = await params;
  const g = await guard(collection); if (g) return g;
  const docs = await model(collection).find({ deletedAt: { $exists: false } }).sort({ order: 1, createdAt: -1 }).lean();
  return NextResponse.json(docs);
}

export async function POST(req: Request, { params }: Ctx) {
  const { collection } = await params;
  const g = await guard(collection); if (g) return g;
  const def = getDef(collection)!;
  const data = clean(collection, await req.json());
  for (const f of def.fields) if (f.required && !data[f.name]) return new NextResponse(`${f.label} is required`, { status: 400 });
  if (def.singleton) {
    const doc = await model(collection).findOneAndUpdate({}, { $set: data }, { upsert: true, new: true }).lean();
    refresh();
    await logActivity({ action: "update", collection, docId: String((doc as any)?._id ?? ""), title: def.label, fields: Object.keys(data) });
    return NextResponse.json(doc);
  }
  if (data.order == null) data.order = (await model(collection).countDocuments()) + 1;
  if (!data.status && def.fields.some((f) => f.name === "status")) data.status = "published";
  const doc = await model(collection).create(data);
  refresh();
  await logActivity({ action: "create", collection, docId: String(doc._id), title: titleOf(data, def.titleField) });
  return NextResponse.json(doc, { status: 201 });
}
