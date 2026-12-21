"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import Img from "./Img";

type C = { _id?: string; title: string; issuer?: string; kind?: string; date?: string; credentialUrl?: string; credentialId?: string; thumb?: string; file?: string };

export default function CertGrid({ certs, compact = false }: { certs: C[]; compact?: boolean }) {
  const kinds = ["All", ...Array.from(new Set(certs.map((c) => c.kind).filter(Boolean) as string[]))];
  const [k, setK] = useState("All");
  const [open, setOpen] = useState<C | null>(null);
  const shown = k === "All" ? certs : certs.filter((c) => c.kind === k);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);

  return (
    <>
      {!compact && kinds.length > 2 && (
        <div role="tablist" aria-label="Filter certifications" className="mb-8 flex flex-wrap gap-2">
          {kinds.map((x) => (
            <button key={x} role="tab" aria-selected={k === x} onClick={() => setK(x)}
              className={cn("pill h-10 gap-2.5 border font-normal", k === x ? "border-paper bg-paper text-ink" : "border-line text-paper hover:border-paper")}>
              {x} <span className="mono opacity-60">{x === "All" ? certs.length : certs.filter((c) => c.kind === x).length}</span>
            </button>
          ))}
        </div>
      )}
      <ul className={cn("grid gap-4", compact ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-3")}>
        {shown.map((c, i) => (
          <motion.li key={c._id ?? c.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ duration: 0.6, delay: (i % 3) * 0.06, ease: [0.16, 1, 0.3, 1] }}>
            <button onClick={() => setOpen(c)} data-cursor="OPEN" className="dots group block w-full overflow-hidden rounded-[22px] border border-line bg-ink-deep text-left transition-colors hover:border-paper/40">
              <div className="relative m-3 aspect-[1.414/1] overflow-hidden rounded-[14px] bg-paper/5 shadow-[0_18px_40px_rgba(0,0,0,.45)]">
                {c.thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <Img src={c.thumb} alt="" sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]" />
                ) : (
                  <div className="grid h-full place-items-center p-6 text-center"><span className="font-display text-xl font-semibold">{c.title}</span></div>
                )}
                {c.kind && <span className="absolute left-2 top-2 bg-accent px-1.5 py-0.5 font-mono text-[11px] font-medium text-ink">{c.kind.toUpperCase()}</span>}
              </div>
              <div className="px-5 pb-5 pt-2">
                <p className="font-display text-lg font-semibold leading-tight tracking-[-0.02em]">{c.title}</p>
                <p className="mt-1.5 font-mono text-[11px] text-accent/90">{[c.issuer, c.date].filter(Boolean).join(" · ")}</p>
              </div>
            </button>
          </motion.li>
        ))}
      </ul>

      <AnimatePresence>
        {open && (
          <motion.div role="dialog" aria-modal="true" aria-label={open.title} className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/95 p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}>
            <motion.div className="w-full max-w-4xl" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ease: [0.16, 1, 0.3, 1], duration: 0.5 }} onClick={(e) => e.stopPropagation()}>
              {open.thumb && (
                // eslint-disable-next-line @next/next/no-img-element
                <Img src={open.thumb} alt={open.title} blur={false} sizes="(min-width: 768px) 768px, 100vw" className="h-auto max-h-[70vh] w-full bg-white object-contain" />
              )}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="display text-2xl">{open.title}</p>
                  <p className="mono text-muted">{[open.issuer, open.date, open.credentialId && `ID ${open.credentialId}`].filter(Boolean).join(" · ")}</p>
                </div>
                <div className="flex gap-2">
                  {open.credentialUrl && <a href={open.credentialUrl} target="_blank" rel="noopener" className="pill pill-signal">Verify ↗</a>}
                  {open.file && <a href={open.file} target="_blank" rel="noopener" className="pill pill-line">PDF ↗</a>}
                  <button onClick={() => setOpen(null)} className="pill pill-line">Close</button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
