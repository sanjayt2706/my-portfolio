import "server-only";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { IMMUTABLE, hasR2 as r2Configured, publicUrl, r2 } from "./r2";

export { getObject, putObject, publicUrl } from "./r2";

export const hasR2 = r2Configured();

export function safeKey(folder: string, filename: string) {
  const clean = filename.toLowerCase().replace(/[^a-z0-9.\-_]+/g, "-").replace(/-+/g, "-");
  const safeFolder = folder.toLowerCase().replace(/[^a-z0-9\-_/]+/g, "").replace(/^\/+|\/+$/g, "") || "uploads";
  return `${safeFolder}/${Date.now().toString(36)}-${clean}`;
}

/** Presigned PUT so the browser uploads straight to R2 (big videos never touch the server). Keys are unique, so cache forever. */
export async function presign(key: string, contentType: string) {
  // TODO(phase): add CacheControl: IMMUTABLE once R2 CORS allows the Cache-Control request header.
  void IMMUTABLE;
  const url = await getSignedUrl(r2(), new PutObjectCommand({ Bucket: process.env.R2_BUCKET!, Key: key, ContentType: contentType }), { expiresIn: 3600 });
  return { url, publicUrl: publicUrl(key) };
}
