import { NextResponse } from "next/server";
import { guard, refresh } from "@/lib/adminApi";
import { seedCollections } from "@/lib/seed";
import { logActivity } from "@/lib/activity";

/** One-click import of content/seed/*.json into any EMPTY collection (never overwrites). */
export async function POST() {
  const g = await guard(); if (g) return g;
  const report = await seedCollections();
  refresh();
  await logActivity({ action: "seed", detail: Object.entries(report).filter(([, v]) => v.startsWith("imported")).map(([k]) => k).join(", ") || "nothing new" });
  return NextResponse.json(report);
}
