"use client";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Img from "./Img";
import InViewVideo from "./InViewVideo";
import { imgSrc, type ImageValue } from "@/lib/media";

type P = { slug: string; title: string; year?: string; type?: string; oneLiner?: string; categories?: string[] | string; cover?: string | ImageValue; preview?: string; featured?: boolean; role?: string };
const arr = (v: unknown) => (Array.isArray(v) ? v : String(v ?? "").split(",")).map((x) => String(x).trim()).filter(Boolean);
const Arrow = ({ className = "" }) => <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden><path d="M4 12 12 4M5 4h7v7" /></svg>;

export function WorkCard({ p, size = "lg" }: { p: P; size?: "lg" | "sm" }) {
  return (
    <Link href={`/work/${p.slug}`} draggable={false} className={`group relative block shrink-0 ${size === "lg" ? "w-[clamp(280px,34vw,560px)]" : "w-[clamp(240px,26vw,420px)]"}`}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-[22px] bg-tile">
        {p.preview ? <InViewVideo src={p.preview} poster={imgSrc(p.cover)} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
          : p.cover ? (
            <Img src={p.cover} alt="" draggable={false} sizes={size === "lg" ? "(min-width: 768px) 34vw, 280px" : "(min-width: 768px) 26vw, 240px"} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
          ) : (
            <div className="dots grid h-full place-items-center bg-tile p-6"><span className="font-display text-[clamp(2rem,4vw,3.6rem)] font-semibold uppercase leading-none tracking-[-0.04em] text-paper/80">{p.title.split(/[:—-]/)[0]}</span></div>
          )}
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-ink/60 opacity-0 backdrop-blur-[2px] transition-opacity duration-500 group-hover:opacity-100">
          <span className="font-display text-[clamp(1.6rem,3vw,2.8rem)] font-semibold uppercase tracking-[-0.04em]">{p.title.split(/[:—]/)[0]}</span>
          <span className="mt-1 text-xl text-paper/80">{p.year}</span>
          <span className="mt-5 rounded-full border border-paper/60 px-5 py-2.5 text-lg">{p.type ?? "Project"}</span>
        </div>
        <span className="absolute bottom-4 right-4 grid h-[clamp(52px,5vw,76px)] w-[clamp(52px,5vw,76px)] place-items-center rounded-full bg-accent text-ink transition-transform duration-500 group-hover:rotate-45"><Arrow className="h-1/3 w-1/3" /></span>
      </div>
    </Link>
  );
}

/** Two auto-scrolling rows of project cards (JAB works marquee). */
export function WorkMarquee({ projects }: { projects: P[] }) {
  const a = projects.length ? projects : [];
  const rowA = [...a, ...a, ...a];
  const rowB = [...a].reverse();
  return (
    <div className="mx-[calc(50%-50vw)] space-y-[clamp(12px,1.4vw,20px)]">
      <div className="mq-mask overflow-hidden py-1.5 [&:hover_.mq-run]:[animation-play-state:paused]">
        <div className="mq-run flex w-max gap-[clamp(12px,1.4vw,20px)]" style={{ ["--dur" as any]: "60s" }}>
          {[...rowA, ...rowA].map((p, i) => <WorkCard key={i} p={p} />)}
        </div>
      </div>
      <div className="mq-rev mq-mask overflow-hidden py-1.5 [&:hover_.mq-run]:[animation-play-state:paused]">
        <div className="mq-run flex w-max gap-[clamp(12px,1.4vw,20px)]" style={{ ["--dur" as any]: "70s" }}>
          {[...rowB, ...rowB, ...rowB, ...rowB].map((p, i) => <WorkCard key={i} p={p} size="sm" />)}
        </div>
      </div>
    </div>
  );
}

/** Filter pills + JAB project rows. */
export function WorkList({ projects }: { projects: P[] }) {
  const cats = ["All", ...(projects.some((p) => p.featured) ? ["Featured"] : []), ...Array.from(new Set(projects.flatMap((p) => arr(p.categories))))];
  const [cat, setCat] = useState("All");
  const match = (p: P, c: string) => c === "All" || (c === "Featured" ? !!p.featured : arr(p.categories).includes(c));
  const shown = projects.filter((p) => match(p, cat));
  return (
    <div>
      <div role="tablist" aria-label="Filter projects" className="flex flex-wrap gap-2">
        {cats.map((c) => (
          <button key={c} role="tab" aria-selected={cat === c} onClick={() => setCat(c)}
            className={`pill h-10 gap-2.5 border font-normal ${cat === c ? "border-paper bg-paper text-ink" : "border-line text-paper hover:border-paper"}`}>
            {c}<span className={`grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs ${cat === c ? "bg-accent text-ink" : "bg-paper/10"}`}>{projects.filter((p) => match(p, c)).length}</span>
          </button>
        ))}
      </div>
      <ul className="mt-5 border-t border-line">
        <AnimatePresence initial={false}>
          {shown.map((p) => (
            <motion.li key={p.slug} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="border-b border-line">
              <Link href={`/work/${p.slug}`} className="group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 py-[clamp(18px,2vw,26px)] md:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_auto_auto]">
                <span className="font-display text-[clamp(1.7rem,3.4vw,3.2rem)] font-medium leading-none tracking-[-0.035em] transition-transform duration-500 group-hover:translate-x-2">
                  {p.title.split(/[:—]/)[0]}{p.featured && <i className="ml-1 inline-block h-[0.2em] w-[0.2em] -translate-y-[0.9em] rounded-full bg-accent" />}
                </span>
                <span className="text-paper/60 max-md:col-start-1 max-md:row-start-2">{p.oneLiner?.slice(0, 60) ?? p.type}</span>
                <span className="text-xl text-paper/70 max-md:hidden">{p.year}</span>
                <Arrow className="h-[clamp(22px,2vw,30px)] w-[clamp(22px,2vw,30px)] text-accent transition-transform duration-500 group-hover:rotate-45 max-md:row-span-2" />
              </Link>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
