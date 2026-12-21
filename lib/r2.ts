// Cloudflare R2 (S3 API) client and object helpers. No "server-only" so scripts can use it;
// app code should import through lib/storage.ts.
import { S3Client, PutObjectCommand, GetObjectCommand, HeadObjectCommand, ListObjectsV2Command, DeleteObjectsCommand } from "@aws-sdk/client-s3";

export const IMMUTABLE = "public, max-age=31536000, immutable";

export const hasR2 = () =>
  Boolean(process.env.R2_ACCOUNT_ID && process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY && process.env.R2_BUCKET);

let client: S3Client | null = null;
export function r2() {
  if (!client) {
    client = new S3Client({
      region: "auto",
      endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID!, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY! },
    });
  }
  return client;
}

const bucket = () => process.env.R2_BUCKET!;
export const publicUrl = (key: string) => `${(process.env.R2_PUBLIC_URL ?? "").replace(/\/$/, "")}/${key}`;

export async function putObject(key: string, body: Buffer, contentType: string, cacheControl = IMMUTABLE) {
  await r2().send(new PutObjectCommand({ Bucket: bucket(), Key: key, Body: body, ContentType: contentType, CacheControl: cacheControl }));
}

export async function getObject(key: string): Promise<Buffer> {
  const r = await r2().send(new GetObjectCommand({ Bucket: bucket(), Key: key }));
  return Buffer.from(await r.Body!.transformToByteArray());
}

/** Size in bytes, or null if the object doesn't exist. */
export async function headSize(key: string): Promise<number | null> {
  try {
    const r = await r2().send(new HeadObjectCommand({ Bucket: bucket(), Key: key }));
    return r.ContentLength ?? null;
  } catch (e: any) {
    if (e?.$metadata?.httpStatusCode === 404 || e?.name === "NotFound") return null;
    throw e;
  }
}

export type StoredObject = { key: string; size: number; modified: string };

/** Every object in the bucket (paginated, 1000 per request). */
export async function listObjects(prefix?: string): Promise<StoredObject[]> {
  const out: StoredObject[] = [];
  let token: string | undefined;
  do {
    const r = await r2().send(new ListObjectsV2Command({ Bucket: bucket(), Prefix: prefix, ContinuationToken: token }));
    for (const o of r.Contents ?? []) if (o.Key) out.push({ key: o.Key, size: o.Size ?? 0, modified: (o.LastModified ?? new Date(0)).toISOString() });
    token = r.IsTruncated ? r.NextContinuationToken : undefined;
  } while (token);
  return out;
}

/** Delete up to any number of keys (batched by 1000, the S3 limit). Returns keys that failed. */
export async function deleteObjects(keys: string[]): Promise<string[]> {
  const failed: string[] = [];
  for (let i = 0; i < keys.length; i += 1000) {
    const r = await r2().send(new DeleteObjectsCommand({ Bucket: bucket(), Delete: { Objects: keys.slice(i, i + 1000).map((Key) => ({ Key })), Quiet: true } }));
    for (const e of r.Errors ?? []) if (e.Key) failed.push(e.Key);
  }
  return failed;
}
