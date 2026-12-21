// Image values stored in MongoDB: a legacy URL string, or an ImageValue made by lib/images.ts.
// Client-safe (no Node APIs): used by components, the admin, the upload API and scripts.
import { z } from "zod";
// Variants for the few images that stay in public/ (built by `node scripts/migrate-media.mjs --local-only`).
import localImages from "../content/local-images.json";

/** Hero character `sizes`: shared by <Img> in HeroCharacter and the preload on the home page. */
export const HERO_SIZES = "(min-width: 768px) 62vw, 290px";
/** Fallbacks used when settings has no image (these two files stay local, see migrate-media.mjs). */
export const HERO_FALLBACK = "/media/avatars/avatar-chibi.webp";
export const AVATAR_FALLBACK = "/media/avatars/mark.webp";
/** Static hero laptop for phones / reduced motion (desktop renders it in 3D). Stays local. */
export const LAPTOP_STATIC = "/media/avatars/laptop.webp";
export const MENU_FALLBACK = "/media/avatars/avatar-bust.webp";
export const FOOTER_FALLBACK = "/media/avatars/avatar-stand.webp";
/** Files the site's code points at directly. The media library treats them as in use. */
export const CODE_REFS = [HERO_FALLBACK, AVATAR_FALLBACK, LAPTOP_STATIC, MENU_FALLBACK, FOOTER_FALLBACK];

/** Widths generated for every uploaded image (never larger than the original). */
export const VARIANT_WIDTHS = [640, 1280, 1920] as const;

export const imageValue = z.object({
  src: z.string().min(1).max(2000),
  srcset: z.string().max(4000),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  blur: z.string().max(4000), // data:image/webp;base64,... (24px wide, ~300 bytes)
});
export type ImageValue = z.infer<typeof imageValue>;

/** Either form is accepted wherever an image field is read. */
export const imageField = z.union([z.string().max(2000), imageValue]);

/**
 * Widths that exist on storage for an image of this intrinsic width.
 * Standard widths below the original, plus the original itself (capped at 1920).
 * 3000px → [640,1280,1920]   1000px → [640,1000]   500px → [500]
 */
export function widthsFor(width: number): number[] {
  const top = Math.min(width, VARIANT_WIDTHS[VARIANT_WIDTHS.length - 1]);
  return [...new Set([...VARIANT_WIDTHS.filter((w) => w < top), top])];
}

/**
 * next/image asks for a URL at `requested` px (from its deviceSizes/imageSizes list, already
 * multiplied by DPR). Return which of the `available` widths (ascending) to serve.
 */
export function pickWidth(available: number[], requested: number): number {
  // TODO(human): choose the variant to serve. Placeholder: always the largest.
  return available[available.length - 1];
}

/** foo/bar.webp → foo/bar-640.avif (works for keys and full URLs) */
export function variantUrl(src: string, width: number, format: "avif" | "webp") {
  return `${src.replace(/\.[a-z0-9]+(\?.*)?$/i, "")}-${width}.${format}`;
}

export function toImage(v: unknown): ImageValue | null {
  if (typeof v === "string") return (localImages as Record<string, ImageValue>)[v] ?? null;
  const parsed = imageValue.safeParse(v);
  return parsed.success ? parsed.data : null;
}

/** Plain URL for places that can't use variants (video poster, raw HTML, OG tags). */
export function imgSrc(v: unknown): string {
  if (typeof v === "string") return v;
  return toImage(v)?.src ?? "";
}

/** Image list fields may hold strings, objects or a newline string (legacy admin input). */
export function imageList(v: unknown): (string | ImageValue)[] {
  if (Array.isArray(v)) return v.filter((x) => (typeof x === "string" ? x : toImage(x)));
  return typeof v === "string" ? v.split("\n").map((s) => s.trim()).filter(Boolean) : [];
}
