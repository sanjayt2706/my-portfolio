import mongoose, { Schema, type Model } from "mongoose";

const uri = process.env.MONGODB_URI;
export const hasDb = Boolean(uri);

type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
const g = globalThis as unknown as { _mongo?: Cache };
const cache: Cache = g._mongo ?? (g._mongo = { conn: null, promise: null });

export async function connect() {
  if (!uri) throw new Error("MONGODB_URI is not set");
  if (cache.conn) return cache.conn;
  if (!cache.promise) cache.promise = mongoose.connect(uri, { bufferCommands: false, serverSelectionTimeoutMS: 8000 });
  cache.conn = await cache.promise;
  return cache.conn;
}

// Flexible documents; field shapes are defined in lib/collections.ts
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function model(name: string): Model<any> {
  if (mongoose.models[name]) return mongoose.models[name] as Model<any>;
  const schema = new Schema({}, { strict: false, timestamps: true, minimize: false });
  return mongoose.model(name, schema, name) as unknown as Model<any>;
}
