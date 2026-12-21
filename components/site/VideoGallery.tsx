"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { imgSrc, type ImageValue } from "@/lib/media";

export type VideoItem = {
  _id?: string; title: string; category?: string; client?: string; roles?: string[] | string; software?: string[] | string;
  year?: string; aspect?: string; duration?: string; poster?: string | ImageValue; preview?: string; src: string;
};

const ratio = (a?: string) => {
  const [w, h] = String(a || "16:9").split(":").map(Number);
  return w && h ? `${w} / ${h}` : "16 / 9";
};
const list = (v: unknown) => (Array.isArray(v) ? v : String(v ?? "").split(",")).map((x) => String(x).trim()).filter(Boolean);

/** Muted preview that plays while in view (scroll) AND on hover; pauses when out of view. */
export function PreviewVideo({ poster, src, className, label = "PLAY", onOpen, title }: {
  poster?: string | ImageValue; src?: string; className?: string; label?: string; onOpen?: () => void; title: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v || !src) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && e.intersectionRatio >= 0.45) {
          if (!v.src) v.src = src;
          v.play().catch(() => {});
        } else v.pause();
      },
      { threshold: [0, 0.45, 1] }
    );
    io.observe(v);
    return () => io.disconnect();
  }, [src]);

  return (
    <button
      type="button"
      onClick={onOpen}
      onMouseEnter={() => { const v = ref.current; if (v && src) { if (!v.src) v.src = src; v.play().catch(() => {}); } }}
      onFocus={() => ref.current?.play().catch(() => {})}
      data-cursor={label}
      aria-label={`Play ${title} with sound`}
      className={cn("group relative block w-full overflow-hidden rounded-[22px] bg-tile text-left", className)}
    >
      {poster && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imgSrc(poster)} alt="" loading="lazy" decoding="async" className={cn("absolute inset-0 h-full w-full object-cover transition-opacity duration-500", ready ? "opacity-0" : "opacity-100")} />
      )}
      {src && (
        <video
          ref={ref}
          muted
          loop
          playsInline
          preload="none"
          onPlaying={() => setReady(true)}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          style={{ transitionTimingFunction: "var(--ease-out-expo)" }}
        />
      )}
      {!poster && !src && <div className="absolute inset-0 grid place-items-center mono text-muted">Add a video in /admin</div>}
    </button>
  );
}

export function Lightbox({ items, index, onClose, onNav }: { items: VideoItem[]; index: number; onClose: () => void; onNav: (d: number) => void }) {
  const it = items[index];
  const ref = useRef<HTMLVideoElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNav(1);
      if (e.key === "ArrowLeft") onNav(-1);
    };
    addEventListener("keydown", key);
    document.documentElement.style.overflow = "hidden";
    (window as any).__lenis?.stop();
    return () => {
      removeEventListener("keydown", key);
      document.documentElement.style.overflow = "";
      (window as any).__lenis?.start();
      prev?.focus();
    };
  }, [onClose, onNav]);

  useEffect(() => { ref.current?.play().catch(() => {}); }, [index]);

  const vertical = (() => { const [w, h] = String(it.aspect || "16:9").split(":").map(Number); return h > w; })();

  return (
    <motion.div
      role="dialog" aria-modal="true" aria-label={it.title}
      className="fixed inset-0 z-[80] flex flex-col bg-ink/95 backdrop-blur-sm"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
    >
      <div className="flex items-center justify-between gutter h-16">
        <span className="font-mono text-xs text-paper/60">{String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</span>
        <button ref={closeBtn} onClick={onClose} className="pill pill-line h-10">Close · Esc</button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center gutter">
        <button onClick={() => onNav(-1)} aria-label="Previous video" className="absolute left-2 z-10 hidden h-12 w-12 rounded-full border border-line md:block hover:border-paper">←</button>
        <motion.video
          key={it.src}
          ref={ref}
          src={it.src}
          poster={imgSrc(it.poster) || undefined}
          controls
          playsInline
          autoPlay
          className={cn("max-h-full bg-black shadow-[var(--shadow-lift)]", vertical ? "h-full w-auto" : "w-full max-w-6xl")}
          initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        />
        <button onClick={() => onNav(1)} aria-label="Next video" className="absolute right-2 z-10 hidden h-12 w-12 rounded-full border border-line md:block hover:border-paper">→</button>
      </div>
      <div className="gutter flex flex-wrap items-end justify-between gap-4 py-5">
        <div>
          <p className="display text-2xl md:text-3xl">{it.title}</p>
          <p className="mono text-muted mt-1">{[it.category, it.client, it.year].filter(Boolean).join(" · ")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[...list(it.roles), ...list(it.software)].map((r) => (
            <span key={r} className="rounded-full border border-line px-3 py-1 mono text-muted">{r}</span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default function VideoGallery({ items, variant = "grid", filters = false }: { items: VideoItem[]; variant?: "grid" | "strip"; filters?: boolean }) {
  const [open, setOpen] = useState<number | null>(null);
  const [cat, setCat] = useState("All");
  const cats = ["All", ...Array.from(new Set(items.map((i) => i.category).filter(Boolean) as string[]))];
  const shown = cat === "All" ? items : items.filter((i) => i.category === cat);
  const nav = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + shown.length) % shown.length)), [shown.length]);

  useEffect(() => {
    const q = new URLSearchParams(location.search).get("v");
    if (q) { const i = shown.findIndex((x) => x._id === q); if (i >= 0) setOpen(i); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!items.length) {
    return <div className="border border-line p-10 text-center mono text-muted">No videos yet. Add them in /admin → Video editing.</div>;
  }

  return (
    <>
      {filters && cats.length > 2 && (
        <div role="tablist" aria-label="Filter videos" className="mb-8 flex flex-wrap gap-2">
          {cats.map((c) => (
            <button key={c} role="tab" aria-selected={cat === c} onClick={() => setCat(c)}
              className={cn("pill h-10 gap-2.5 border font-normal", cat === c ? "border-paper bg-paper text-ink" : "border-line text-paper hover:border-paper")}>
              {c}<span className={cn("grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs", cat === c ? "bg-accent text-ink" : "bg-paper/10")}>{c === "All" ? items.length : items.filter((i) => i.category === c).length}</span>
            </button>
          ))}
        </div>
      )}

      <div className={cn(variant === "strip" ? "grid grid-cols-2 gap-3 md:grid-cols-4" : "columns-1 gap-[clamp(12px,1.4vw,20px)] sm:columns-2 lg:columns-3")}>
        {shown.map((it, i) => (
          <motion.figure
            key={it._id ?? it.src}
            className={cn(variant === "grid" && "mb-[clamp(12px,1.4vw,20px)] break-inside-avoid")}
            initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "0px 0px -5% 0px" }}
            transition={{ duration: 0.8, delay: (i % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
          >
            <div style={{ aspectRatio: variant === "strip" ? "4 / 5" : ratio(it.aspect) }} className="relative">
              <PreviewVideo title={it.title} poster={it.poster} src={it.preview || it.src} onOpen={() => setOpen(i)} className="h-full" />
            </div>
            <figcaption className="mt-3 flex items-baseline justify-between gap-3">
              <span className="font-display text-lg font-semibold tracking-[-0.02em]">{it.title}</span>
              <span className="whitespace-nowrap text-sm text-paper/55">{[it.category, it.duration].filter(Boolean).join(" · ")}</span>
            </figcaption>
          </motion.figure>
        ))}
      </div>

      <AnimatePresence>
        {open !== null && shown[open] && <Lightbox items={shown} index={open} onClose={() => setOpen(null)} onNav={nav} />}
      </AnimatePresence>
    </>
  );
}
