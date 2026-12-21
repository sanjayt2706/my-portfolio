"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn, isVideo } from "@/lib/utils";
import Img from "./Img";
import InViewVideo from "./InViewVideo";
import { imgSrc, type ImageValue } from "@/lib/media";

type P = { slug: string; title: string; year?: string; stack?: string[] | string; cover?: string | ImageValue; preview?: string; oneLiner?: string };
const stackOf = (s: P["stack"]) => (Array.isArray(s) ? s : String(s ?? "").split(",")).map((x) => String(x).trim()).filter(Boolean);

/** josesentis.com-style numbered list with a preview that follows the cursor (desktop) / expands inline (touch). */
export default function ProjectList({ projects }: { projects: P[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [touch, setTouch] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0, cx: 0, cy: 0 });

  useEffect(() => {
    setTouch(window.matchMedia("(pointer: coarse)").matches);
    let id = 0;
    const loop = () => {
      const p = pos.current;
      p.cx += (p.x - p.cx) * 0.12; p.cy += (p.y - p.cy) * 0.12;
      if (box.current) box.current.style.transform = `translate3d(${p.cx}px, ${p.cy}px, 0) translate(-50%, -50%)`;
      id = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => { pos.current.x = e.clientX; pos.current.y = e.clientY; };
    addEventListener("pointermove", move);
    id = requestAnimationFrame(loop);
    return () => { removeEventListener("pointermove", move); cancelAnimationFrame(id); };
  }, []);

  return (
    <div className="relative" onMouseLeave={() => setActive(null)}>
      <ul className="border-t hairline">
        {projects.map((p, i) => {
          const dim = active !== null && active !== i;
          return (
            <li key={p.slug} className="border-b hairline">
              <Link
                href={`/work/${p.slug}`}
                data-cursor="VIEW"
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={(e) => { if (touch && expanded !== i) { e.preventDefault(); setExpanded(i); } }}
                className={cn("grid grid-cols-[3rem_1fr] items-baseline gap-x-4 py-6 transition-opacity duration-500 md:grid-cols-[5rem_1fr_auto_5rem] md:py-8", dim ? "opacity-30" : "opacity-100")}
              >
                <span className="mono text-muted">{String(i + 1).padStart(2, "0")}</span>
                <span className="display text-[clamp(1.75rem,4.4vw,4rem)] transition-transform duration-500 md:group-hover:translate-x-2">{p.title}</span>
                <span className="col-start-2 mono text-muted md:col-start-auto md:text-right">{stackOf(p.stack).slice(0, 3).join(" · ")}</span>
                <span className="hidden mono text-muted md:block md:text-right">{p.year}</span>
              </Link>
              <AnimatePresence>
                {touch && expanded === i && (
                  <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                    <div className="pb-6"><Media p={p} className="aspect-[16/10] w-full" /><p className="mt-3 text-sm text-muted">Tap again to open →</p></div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>

      {!touch && (
        <div ref={box} aria-hidden className="pointer-events-none fixed left-0 top-0 z-30 hidden md:block">
          <AnimatePresence mode="popLayout">
            {active !== null && (
              <motion.div
                key={active}
                className="w-[340px] overflow-hidden shadow-[var(--shadow-lift)]"
                initial={{ opacity: 0, scale: 0.85, rotate: -2 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <Media p={projects[active]} className="aspect-[16/10] w-full" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

export function Media({ p, className }: { p: P; className?: string }) {
  const cover = imgSrc(p.cover);
  const vid = p.preview || (isVideo(cover) ? cover : "");
  if (vid) return <InViewVideo src={vid} poster={cover && !isVideo(cover) ? cover : undefined} className={cn("object-cover bg-ink-2", className)} />;
  if (cover) return <Img src={p.cover} alt="" sizes="(min-width: 768px) 40vw, 100vw" className={cn("h-auto object-cover bg-ink-2", className)} />;
  return <Placeholder title={p.title} className={className} />;
}

/** Typographic cover until a real image is uploaded (no fake stock art). */
export function Placeholder({ title, className }: { title: string; className?: string }) {
  const initials = title.split(/\s+/).filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0]).join("");
  return (
    <div className={cn("relative grid place-items-center overflow-hidden bg-ink-2", className)}>
      <span className="display text-[7rem] leading-none text-accent">{initials}</span>
      <span className="absolute bottom-3 left-3 mono text-muted">cover: add in /admin</span>
    </div>
  );
}
