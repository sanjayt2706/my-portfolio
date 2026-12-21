"use client";
import { useState } from "react";
import { AnimatePresence } from "motion/react";
import { PreviewVideo, Lightbox, type VideoItem } from "./VideoGallery";

/** JAB "Labs" look: dotted panels, lime code labels, mono stack lines; here showing edits (scroll + hover play). */
export function EditLabs({ items }: { items: VideoItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <div className="grid gap-[clamp(12px,1.4vw,20px)] md:grid-cols-2">
        {items.map((it, i) => (
          <article key={it.src + i} className="dots relative overflow-hidden rounded-[22px] border border-line bg-ink-deep p-[clamp(16px,2vw,28px)] pt-14">
            <span className="absolute left-5 top-5 flex items-center gap-2 text-[1.05rem]"><i className="h-2.5 w-2.5 rounded-full bg-accent" />{it.category || "Edit"}</span>
            <span className="absolute right-5 top-5 flex items-center gap-2 font-mono text-[11px] text-paper/60">
              <b className="bg-accent px-1.5 py-0.5 font-medium text-ink">EDIT {String(i + 1).padStart(2, "0")}</b>
              {(it.title || "edit").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.mp4
            </span>
            <div className="relative mx-auto" style={{ aspectRatio: "16 / 10" }}>
              <PreviewVideo title={it.title} poster={it.poster} src={it.preview || it.src} onOpen={() => setOpen(i)} className="h-full shadow-[0_24px_60px_rgba(0,0,0,.5)]" />
              <span className="absolute -left-2 bottom-6 bg-accent px-2 py-0.5 font-mono text-[11px] font-medium text-ink">{it.aspect || "16:9"}</span>
              <span className="absolute -right-2 top-6 bg-accent px-2 py-0.5 font-mono text-[11px] font-medium text-ink">{it.duration || "0:00"}</span>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-accent/90">
              <span>{[...(Array.isArray(it.roles) ? it.roles : String(it.roles ?? "").split(","))].map((s) => String(s).trim().toLowerCase()).filter(Boolean).join(" · ") || "edit"}</span>
              <span className="text-paper/50">{it.title}</span>
            </div>
          </article>
        ))}
      </div>
      <AnimatePresence>{open !== null && <Lightbox items={items} index={open} onClose={() => setOpen(null)} onNav={(d) => setOpen((o) => (o === null ? o : (o + d + items.length) % items.length))} />}</AnimatePresence>
    </>
  );
}
