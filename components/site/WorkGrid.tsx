"use client";
import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Media } from "./ProjectList";
import { cn } from "@/lib/utils";

type P = { slug: string; title: string; year?: string; type?: string; oneLiner?: string; categories?: string[] | string; stack?: string[] | string; cover?: string; preview?: string };
const arr = (v: unknown) => (Array.isArray(v) ? v : String(v ?? "").split(",")).map((x) => String(x).trim()).filter(Boolean);

/** JAB.DEV "My works" grid with filter tabs. */
export default function WorkGrid({ projects }: { projects: P[] }) {
  const cats = ["All", ...Array.from(new Set(projects.flatMap((p) => arr(p.categories))))];
  const [cat, setCat] = useState("All");
  const shown = cat === "All" ? projects : projects.filter((p) => arr(p.categories).includes(cat));
  return (
    <>
      <div role="tablist" aria-label="Filter projects" className="mb-10 flex flex-wrap gap-2">
        {cats.map((c) => (
          <button key={c} role="tab" aria-selected={cat === c} onClick={() => setCat(c)}
            className={cn("rounded-full border px-4 py-1.5 text-sm transition-colors", cat === c ? "border-accent bg-accent text-ink" : "hairline text-paper/70 hover:text-paper")}>
            {c} <span className="mono opacity-60">{c === "All" ? projects.length : projects.filter((p) => arr(p.categories).includes(c)).length}</span>
          </button>
        ))}
      </div>
      <motion.div layout className="grid gap-x-6 gap-y-14 md:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {shown.map((p, i) => (
            <motion.article key={p.slug} layout initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.6, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}>
              <Link href={`/work/${p.slug}`} data-cursor="VIEW" className="group block">
                <div className="overflow-hidden">
                  <div className="transition-transform duration-700 group-hover:scale-[1.03]" style={{ transitionTimingFunction: "var(--ease-out-expo)" }}>
                    <Media p={p} className="aspect-[16/10] w-full" />
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between mono text-muted">
                  <span>{p.year}</span><span>{p.type}</span>
                </div>
                <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight md:text-3xl">{p.title}</h3>
                <p className="mt-2 max-w-prose text-paper/70">{p.oneLiner}</p>
                <span className="mt-3 inline-block text-sm u-link">View project →</span>
              </Link>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
