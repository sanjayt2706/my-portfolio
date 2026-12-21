import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { connect, hasDb, model } from "./db";

export type Doc = Record<string, any> & { _id?: string };

async function readSeed(name: string): Promise<Doc[] | Doc> {
  try {
    const raw = await fs.readFile(path.join(process.cwd(), "content/seed", `${name}.json`), "utf8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

const sortDocs = (a: Doc, b: Doc) => (Number(a.order ?? 999) - Number(b.order ?? 999));

/** Log "using seed" once per collection per server process, not on every request. */
const warnedEmpty = new Set<string>();
function warnEmptyOnce(name: string) {
  if (warnedEmpty.has(name)) return;
  warnedEmpty.add(name);
  console.warn(`[content] "${name}" is empty in MongoDB, using content/seed/${name}.json (run npm run seed)`);
}

/**
 * Published docs of a collection, sorted by `order`.
 * Falls back to content/seed when there is no DB, the read fails, or the collection is empty.
 * "Empty" counts soft-deleted docs, so deleting items in the admin never resurrects seed data.
 */
export async function getAll(name: string, opts: { includeDrafts?: boolean } = {}): Promise<Doc[]> {
  let docs: Doc[];
  if (hasDb) {
    try {
      await connect();
      const all: any[] = await model(name).find({}).lean();
      if (all.length === 0) {
        warnEmptyOnce(name);
        docs = (await readSeed(name)) as Doc[];
      } else {
        docs = all.filter((d) => !d.deletedAt).map((d) => ({ ...d, _id: String(d._id) }));
      }
    } catch (e) {
      console.error(`[content] DB read failed for ${name}, using seed`, e);
      docs = (await readSeed(name)) as Doc[];
    }
  } else {
    docs = (await readSeed(name)) as Doc[];
  }
  if (!Array.isArray(docs)) docs = [docs];
  if (!opts.includeDrafts) docs = docs.filter((d) => (d.status ?? "published") === "published");
  return docs.sort(sortDocs);
}

export async function getSettings(): Promise<Doc> {
  if (hasDb) {
    try {
      await connect();
      const d: any = await model("settings").findOne({}).lean();
      if (d) return { ...d, _id: String(d._id) };
      warnEmptyOnce("settings");
    } catch (e) {
      console.error("[content] settings DB read failed, using seed", e);
    }
  }
  const s = await readSeed("settings");
  return (Array.isArray(s) ? s[0] : s) ?? {};
}

export async function getBySlug(name: string, slug: string) {
  const all = await getAll(name);
  return all.find((d) => d.slug === slug) ?? null;
}

/** "value | label" lines → tuples */
export const splitLine = (s: string) => s.split("|").map((x) => x.trim());
export const lines = (v: unknown): string[] =>
  Array.isArray(v) ? v.map(String).filter(Boolean) : typeof v === "string" ? v.split("\n").map((s) => s.trim()).filter(Boolean) : [];
export const tags = (v: unknown): string[] =>
  Array.isArray(v) ? v.map(String).filter(Boolean) : typeof v === "string" ? v.split(",").map((s) => s.trim()).filter(Boolean) : [];
