// Shared seeding logic: used by POST /api/admin/seed and `npm run seed` (scripts/seed.mjs).
// Relative imports only, so the CLI script can load this file outside Next.js.
import fs from "node:fs/promises";
import path from "node:path";
import { model } from "./db";
import { COLLECTIONS } from "./collections";

export type SeedReport = Record<string, string>;

/** Collections that hold visitor data, never seeded or wiped. */
const SKIP = new Set(["enquiries"]);

/**
 * Import content/seed/<key>.json into every collection in lib/collections.ts.
 * Default: only fills EMPTY collections. `force: true` replaces existing data.
 * Singleton collections (settings) get exactly one document.
 * Caller must have connected to MongoDB first.
 */
export async function seedCollections({ force = false }: { force?: boolean } = {}): Promise<SeedReport> {
  const report: SeedReport = {};
  for (const c of COLLECTIONS) {
    if (SKIP.has(c.key)) continue;
    const M = model(c.key);

    let raw: unknown;
    try {
      raw = JSON.parse(await fs.readFile(path.join(process.cwd(), "content/seed", `${c.key}.json`), "utf8"));
    } catch {
      report[c.key] = "no seed file";
      continue;
    }

    const existing = await M.countDocuments();
    if (existing > 0 && !force) { report[c.key] = `skipped (has ${existing})`; continue; }

    let docs = (Array.isArray(raw) ? raw : [raw]).map((d: Record<string, unknown>) =>
      Object.fromEntries(Object.entries(d).filter(([k]) => !k.startsWith("_"))));
    if (c.singleton) docs = docs.slice(0, 1);

    if (existing > 0) await M.deleteMany({});
    if (docs.length) await M.insertMany(docs);
    report[c.key] = `${existing > 0 ? "replaced" : "imported"} ${docs.length}`;
  }
  return report;
}
