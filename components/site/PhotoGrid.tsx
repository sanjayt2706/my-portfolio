"use client";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import Img from "./Img";
import { imgSrc } from "@/lib/media";

type Ph = { _id?: string; title?: string; src: string; category?: string; location?: string; camera?: string; year?: string };

export default function PhotoGrid({ photos, variant = "grid" }: { photos: Ph[]; variant?: "grid" | "strip" }) {
  const cats = ["All", ...Array.from(new Set(photos.map((p) => p.category).filter(Boolean) as string[]))];
  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState<number | null>(null);
  const shown = cat === "All" ? photos : photos.filter((p) => p.category === cat);
  const nav = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + shown.length) % shown.length)), [shown.length]);

  useEffect(() => {
    if (open === null) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); if (e.key === "ArrowRight") nav(1); if (e.key === "ArrowLeft") nav(-1); };
    addEventListener("keydown", key);
    (window as any).__lenis?.stop();
    return () => { removeEventListener("keydown", key); (window as any).__lenis?.start(); };
  }, [open, nav]);

  if (!photos.length) {
    return (
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className={cn("grid place-items-center border border-dashed hairline mono text-muted", i === 1 ? "aspect-[3/4]" : "aspect-[4/5]")}>
            Photo placeholder: upload in /admin → Photography
          </div>
        ))}
      </div>
    );
  }

  return (
    <>
      {variant === "grid" && cats.length > 2 && (
        <div role="tablist" className="mb-8 flex flex-wrap gap-2">
          {cats.map((c) => (
            <button key={c} role="tab" aria-selected={cat === c} onClick={() => setCat(c)}
              className={cn("rounded-full border px-4 py-1.5 text-sm", cat === c ? "border-accent bg-accent text-ink" : "hairline text-paper/70 hover:text-paper")}>{c}</button>
          ))}
        </div>
      )}
      <div className={variant === "strip" ? "flex gap-3 overflow-x-auto pb-2 snap-x" : "columns-1 gap-4 sm:columns-2 lg:columns-3"}>
        {shown.map((p, i) => (
          <motion.button key={p._id ?? imgSrc(p.src)} onClick={() => setOpen(i)} data-cursor="OPEN"
            className={cn("group relative block overflow-hidden text-left", variant === "strip" ? "h-72 shrink-0 snap-start" : "mb-4 w-full break-inside-avoid")}
            initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: (i % 3) * 0.06, ease: [0.16, 1, 0.3, 1] }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <Img src={p.src} alt={p.title || p.category || "Photograph"} sizes={variant === "strip" ? "(min-width: 768px) 30vw, 70vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"} className={cn("transition-transform duration-700 group-hover:scale-[1.03]", variant === "strip" ? "h-full w-auto" : "h-auto w-full")} />
            {(p.camera || p.location) && (
              <span className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-ink/90 to-transparent p-3 mono text-paper transition-transform duration-500 group-hover:translate-y-0">
                {[p.camera, p.location].filter(Boolean).join(" · ")}
              </span>
            )}
          </motion.button>
        ))}
      </div>
      <AnimatePresence>
        {open !== null && shown[open] && (
          <motion.div role="dialog" aria-modal="true" className="fixed inset-0 z-[80] flex flex-col bg-ink/95" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="gutter flex h-16 items-center justify-between">
              <span className="mono text-muted">{open + 1} / {shown.length}</span>
              <button onClick={() => setOpen(null)} className="h-10 rounded-full border hairline px-4 text-sm">Close · Esc</button>
            </div>
            <div className="relative flex min-h-0 flex-1 items-center justify-center gutter pb-6">
              <button onClick={() => nav(-1)} aria-label="Previous" className="absolute left-2 hidden h-12 w-12 rounded-full border hairline md:block">←</button>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <motion.img key={imgSrc(shown[open].src)} src={imgSrc(shown[open].src)} alt={shown[open].title || "Photograph"} className="max-h-full max-w-full object-contain" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} />
              <button onClick={() => nav(1)} aria-label="Next" className="absolute right-2 hidden h-12 w-12 rounded-full border hairline md:block">→</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
