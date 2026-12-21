// Responsive image pipeline, shared by POST /api/admin/upload(/process) and scripts/migrate-media.mjs.
// No "server-only" import so the CLI script can load it through jiti.
import sharp from "sharp";
import { variantUrl, widthsFor, type ImageValue } from "./media";

export const QUALITY = 78; // WebP (the spec's max)
/**
 * AVIF's quality scale runs "higher" than WebP's: at 78 the AVIFs came out 50% LARGER than WebP 78.
 * 50 looks the same as WebP 78 and is 25-45% smaller (measured on the portfolio's own images).
 */
export const AVIF_QUALITY = 50;
/** Formats sharp can read that we turn into variants (svg/gif stay as they are). */
export const RASTER = /\.(jpe?g|png|webp|avif)$/i;

/**
 * Remove EXIF/XMP/IPTC (incl. GPS) from an original. JPEG: lossless, by dropping the APP1 and
 * APP13 segments; the pixels are untouched. Other formats: re-encoded by sharp, which writes no metadata.
 * Orientation is baked into the pixels first so stripping EXIF can't rotate the photo.
 */
export async function stripMetadata(input: Buffer, key: string): Promise<Buffer> {
  const isJpeg = input[0] === 0xff && input[1] === 0xd8;
  if (isJpeg) {
    const orientation = (await sharp(input).metadata()).orientation ?? 1;
    if (orientation !== 1) return sharp(input).rotate().jpeg({ quality: 92, mozjpeg: true }).toBuffer();
    const out: Buffer[] = [input.subarray(0, 2)];
    let i = 2;
    while (i + 4 <= input.length && input[i] === 0xff) {
      const marker = input[i + 1];
      if (marker === 0xda) break; // start of scan: the rest is image data
      const len = input.readUInt16BE(i + 2);
      if (marker !== 0xe1 && marker !== 0xed) out.push(input.subarray(i, i + 2 + len)); // keep all but APP1/APP13
      i += 2 + len;
    }
    out.push(input.subarray(i));
    return Buffer.concat(out);
  }
  const img = sharp(input, { failOn: "none" }).rotate();
  if (/\.png$/i.test(key)) return img.png().toBuffer();
  if (/\.avif$/i.test(key)) return img.avif({ quality: 70 }).toBuffer();
  return img.webp({ quality: 92 }).toBuffer();
}

export type PutFn =(key: string, body: Buffer, contentType: string) => Promise<unknown>;

/**
 * Make AVIF + WebP at each width in widthsFor(), plus a 24px blur placeholder.
 * `key` is the original's storage key (media/certs/foo.webp); variants go next to it
 * (media/certs/foo-640.avif). `url` is the original's public URL.
 */
export async function makeVariants(input: Buffer, key: string, url: string, put: PutFn): Promise<ImageValue> {
  const base = sharp(input, { failOn: "none" }).rotate(); // apply EXIF orientation once
  const meta = await base.metadata();
  // .rotate() swaps width/height for orientations 5-8
  const swap = (meta.orientation ?? 1) >= 5;
  const width = (swap ? meta.height : meta.width) ?? 0;
  const height = (swap ? meta.width : meta.height) ?? 0;
  if (!width || !height) throw new Error(`Not a readable image: ${key}`);

  const widths = widthsFor(width);
  await Promise.all(widths.flatMap((w) => {
    const resized = base.clone().resize({ width: w, withoutEnlargement: true });
    return [
      resized.clone().avif({ quality: AVIF_QUALITY, effort: 4 }).toBuffer().then((b) => put(variantUrl(key, w, "avif"), b, "image/avif")),
      resized.clone().webp({ quality: QUALITY }).toBuffer().then((b) => put(variantUrl(key, w, "webp"), b, "image/webp")),
    ];
  }));

  const blurBuf = await base.clone().resize({ width: 24 }).webp({ quality: 40 }).toBuffer();
  return {
    src: url,
    srcset: widths.map((w) => `${variantUrl(url, w, "webp")} ${w}w`).join(", "),
    width,
    height,
    blur: `data:image/webp;base64,${blurBuf.toString("base64")}`,
  };
}
