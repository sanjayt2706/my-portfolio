import "server-only";
import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { COOKIE, verifySession } from "./auth";
import { connect, hasDb, model } from "./db";

export const ACTIVITY = "activity";
const KEEP_DAYS = 180;

export type ActivityInput = {
  action: "create" | "update" | "delete" | "reorder" | "upload" | "media-delete" | "seed" | "login" | "login-failed" | "logout" | "signout-all";
  collection?: string;
  docId?: string;
  title?: string;
  /** Field NAMES that changed, never values (values can be private, e.g. enquiry notes). */
  fields?: string[];
  /** Short free text, e.g. "3 files" or the attempted email on a failed login. */
  detail?: string;
  /** Override when there's no session yet (login). */
  actor?: string;
};

const ipHash = (ip: string) => crypto.createHash("sha256").update(ip + (process.env.AUTH_SECRET ?? "")).digest("hex").slice(0, 16);

let indexed = false;
/** Who changed what, when. Never throws: logging must not break the save it describes. */
export async function logActivity(a: ActivityInput) {
  if (!hasDb) return;
  try {
    await connect();
    const M = model(ACTIVITY);
    if (!indexed) {
      indexed = true;
      await M.collection.createIndex({ at: 1 }, { expireAfterSeconds: KEEP_DAYS * 86400, name: "ttl_at" }).catch(() => {});
    }
    const h = await headers();
    const actor = a.actor ?? (await verifySession((await cookies()).get(COOKIE)?.value))?.email;
    const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    await M.collection.insertOne({
      at: new Date(), actor: String(actor ?? "unknown"), action: a.action,
      collection: a.collection, docId: a.docId, title: a.title?.slice(0, 160),
      fields: a.fields?.slice(0, 50), detail: a.detail?.slice(0, 200),
      ip: ipHash(ip), ua: h.get("user-agent")?.slice(0, 160),
    });
  } catch (e) {
    console.error("[activity] log failed", e);
  }
}

/** Doc title for the log line, using the collection's titleField. */
export const titleOf = (doc: Record<string, any> | null | undefined, field: string) =>
  doc ? String(doc[field] ?? doc.title ?? doc.name ?? "") : "";
