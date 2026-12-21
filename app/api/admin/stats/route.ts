import { NextResponse } from "next/server";
import { model } from "@/lib/db";
import { guard } from "@/lib/adminApi";
import { COLLECTIONS } from "@/lib/collections";

export async function GET() {
  const g = await guard(); if (g) return g;
  const counts: Record<string, { total: number; draft: number }> = {};
  for (const c of COLLECTIONS) {
    if (c.singleton) continue;
    const M = model(c.key);
    const alive = { deletedAt: { $exists: false } };
    counts[c.key] = { total: await M.countDocuments(alive), draft: await M.countDocuments({ ...alive, status: "draft" }) };
  }
  const newEnquiries = await model("enquiries").countDocuments({ status: "new", deletedAt: { $exists: false } });
  const latest = await model("enquiries").find({ deletedAt: { $exists: false } }).sort({ createdAt: -1 }).limit(5).lean();
  return NextResponse.json({ counts, newEnquiries, latest });
}
