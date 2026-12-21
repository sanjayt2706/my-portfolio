import fs from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { getBySlug, getSettings, tags } from "@/lib/content";
import { imgSrc, toImage } from "@/lib/media";
import { tokens } from "@/lib/tokens";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Project preview";

const font = (w: number) => fs.readFile(path.join(process.cwd(), "assets/fonts", `general-sans-${w}.ttf`));

/** Local (/media/…) or remote (R2) image → Buffer. Null on any failure: the card still renders. */
async function load(src: string): Promise<Buffer | null> {
  try {
    if (src.startsWith("/")) return await fs.readFile(path.join(process.cwd(), "public", decodeURIComponent(src.split("?")[0])));
    const r = await fetch(src);
    return r.ok ? Buffer.from(await r.arrayBuffer()) : null;
  } catch { return null; }
}

/** Use the 1280 variant when there is one: decoding a 5 MB original for a 560px slot is wasted time. */
function bestSource(v: unknown): string {
  const img = toImage(v as any);
  if (!img) return imgSrc(v as any);
  const m = img.srcset?.split(",").map((s) => s.trim().split(/\s+/)).find(([, w]) => w === "1280w");
  return m?.[0] ?? img.src;
}

export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [p, s] = await Promise.all([getBySlug("projects", slug), getSettings()]);

  // Admin override: serve that image, cropped to 1200×630.
  if (p?.ogImage) {
    const buf = await load(bestSource(p.ogImage));
    if (buf) {
      const png = await sharp(buf).resize(size.width, size.height, { fit: "cover" }).png().toBuffer();
      return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=3600" } });
    }
  }

  // satori can't decode WebP/AVIF: convert the cover to PNG first.
  const coverBuf = p?.cover ? await load(bestSource(p.cover)) : null;
  const cover = coverBuf
    ? `data:image/png;base64,${(await sharp(coverBuf).resize(560, 520, { fit: "cover" }).png().toBuffer()).toString("base64")}`
    : null;
  const title = String(p?.seoTitle || p?.title || "Project");
  const line = String(p?.seoDescription || p?.oneLiner || "");
  const stack = tags(p?.stack).slice(0, 5);

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: tokens.ink, color: tokens.paper, fontFamily: "General Sans", padding: 56, gap: 48 }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 24, color: tokens.muted, letterSpacing: 2, textTransform: "uppercase" }}>
            {[s.name, p?.year].filter(Boolean).join(" · ")}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", fontSize: title.length > 28 ? 64 : 84, fontWeight: 600, lineHeight: 1, letterSpacing: -2 }}>{title}</div>
            {line && <div style={{ display: "flex", fontSize: 28, color: tokens.muted, lineHeight: 1.3 }}>{line.length > 120 ? line.slice(0, 117) + "…" : line}</div>}
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {stack.map((t) => (
              <div key={t} style={{ display: "flex", border: `2px solid ${tokens.line}`, borderRadius: 999, padding: "6px 18px", fontSize: 22 }}>{t}</div>
            ))}
          </div>
        </div>
        {cover && (
          <div style={{ display: "flex", width: 560, height: 518, borderRadius: 16, overflow: "hidden", border: `2px solid ${tokens.line}` }}>
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
            <img src={cover} width={560} height={518} style={{ objectFit: "cover" }} />
          </div>
        )}
        <div style={{ display: "flex", position: "absolute", left: 56, right: 56, bottom: 0, height: 8, background: tokens.accent }} />
      </div>
    ),
    { ...size, fonts: [{ name: "General Sans", data: await font(500), weight: 500 }, { name: "General Sans", data: await font(600), weight: 600 }] },
  );
}
