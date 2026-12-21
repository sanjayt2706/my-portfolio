import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { Analytics } from "@/lib/analyticsDb";
import { model } from "@/lib/db";
import type { PipelineStage } from "mongoose";

export const dynamic = "force-dynamic";
const DAY = 86400000;
const IST = 330 * 60000;
const dayKey = (date: Date) => new Date(date.getTime() + IST).toISOString().slice(0, 10);

export async function GET(req: Request) {
  const g = await guard(); if (g) return g;
  const days = Number(new URL(req.url).searchParams.get("days") ?? 30);
  if (![7, 30, 90].includes(days)) return new Response("Invalid range", { status: 400 });
  const today = Math.floor((Date.now() + IST) / DAY) * DAY - IST;
  const start = new Date(today - (days - 1) * DAY);
  const views = { $match: { event: "pageview" } };
  // One row per category and session, followed by category totals.
  const dimension = (field: string): PipelineStage.FacetPipelineStage[] => [
    views,
    { $group: { _id: { label: "$" + field, session: "$session" }, pageviews: { $sum: 1 } } },
    { $group: { _id: "$_id.label", count: { $sum: 1 }, pageviews: { $sum: "$pageviews" } } },
    { $sort: { count: -1, _id: 1 } }, { $limit: 15 },
  ];
  try {
    const [result] = await Analytics.aggregate([
      { $match: { createdAt: { $gte: start } } },
      { $facet: {
        totals: [{ $group: { _id: "$event", count: { $sum: 1 } } }],
        visitors: [views, { $group: { _id: "$visitor" } }, { $count: "count" }],
        visits: [views, { $group: { _id: "$session" } }, { $count: "count" }],
        sources: dimension("source"),
        countries: dimension("country"),
        devices: dimension("device"),
        pages: [views, { $group: { _id: "$path", count: { $sum: 1 } } }, { $sort: { count: -1, _id: 1 } }, { $limit: 15 }],
        daily: [
          views,
          { $group: { _id: { date: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "Asia/Kolkata" } }, session: "$session" }, pageviews: { $sum: 1 } } },
          { $group: { _id: "$_id.date", visits: { $sum: 1 }, pageviews: { $sum: "$pageviews" } } },
          { $sort: { _id: 1 } },
        ],
      } },
    ]);
    const enquiryCount = await model("enquiries").countDocuments({ createdAt: { $gte: start }, deletedAt: { $exists: false } });
    type Count = { _id: string; count: number; pageviews?: number };
    type Daily = { _id: string; visits: number; pageviews: number };
    const totals = Object.fromEntries((result?.totals ?? []).map((r: Count) => [r._id, r.count]));
    const daily = new Map<string, Daily>((result?.daily ?? []).map((r: Daily) => [r._id, r]));
    const rows = (items: Count[] = []) => items.map(({ _id, count, pageviews }) => ({ label: _id, count, pageviews }));
    return NextResponse.json({
      days, visitors: result?.visitors?.[0]?.count ?? 0, visits: result?.visits?.[0]?.count ?? 0,
      pageviews: totals.pageview ?? 0, resumeClicks: totals.resume_click ?? 0, contactClicks: totals.contact_click ?? 0,
      trackedEnquiries: totals.enquiry_success ?? 0, receivedEnquiries: enquiryCount,
      sources: rows(result?.sources), countries: rows(result?.countries), devices: rows(result?.devices), pages: rows(result?.pages),
      daily: Array.from({ length: days }, (_, i) => {
        const date = dayKey(new Date(start.getTime() + i * DAY));
        return { date, visits: daily.get(date)?.visits ?? 0, pageviews: daily.get(date)?.pageviews ?? 0 };
      }),
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    console.error("[analytics] aggregation failed");
    return new Response("Analytics unavailable", { status: 503 });
  }
}
