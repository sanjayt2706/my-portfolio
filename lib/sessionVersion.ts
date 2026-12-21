import "server-only";
// One counter in MongoDB. Every token carries the value at login time; bumping it
// invalidates every token issued before ("sign out everywhere").
import { connect, hasDb, model } from "./db";

const META = "admin_meta";
const ID = "sessions";

export async function currentSessionVersion(): Promise<number> {
  if (!hasDb) return 0;
  await connect();
  const doc = (await model(META).findOne({ key: ID }).lean()) as { version?: number } | null;
  return doc?.version ?? 0;
}

export async function bumpSessionVersion(): Promise<number> {
  if (!hasDb) throw new Error("Sign out everywhere needs MONGODB_URI");
  await connect();
  const doc = (await model(META).findOneAndUpdate({ key: ID }, { $inc: { version: 1 } }, { upsert: true, new: true }).lean()) as unknown as { version: number };
  return doc.version;
}
