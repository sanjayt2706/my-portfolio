"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Glyph, { type GlyphName } from "./Glyph";
import Img from "./Img";

export type Cap = { title: string; glyph?: string; description?: string; tags?: string[] | string; image?: string };
const arr = (v: unknown) => (Array.isArray(v) ? v : String(v ?? "").split(",")).map((s) => String(s).trim()).filter(Boolean);

const illustrations: Record<string, string> = {
  "backend & apis": "/capabilities/backend.svg",
  "databases & data": "/capabilities/database.svg",
  "security & auth": "/capabilities/security.svg",
  "ai & automation": "/capabilities/automation.svg",
};

function Card({ c }: { c: Cap }) {
  const illustration = illustrations[c.title.trim().toLowerCase()];
  const image = illustration || c.image;
  return (
    <div className="relative flex h-full min-h-[clamp(520px,44vw,780px)] flex-col gap-5 overflow-hidden rounded-[28px] bg-paper p-[clamp(24px,3vw,44px)] text-ink max-md:min-h-0">
      <div className="relative z-10 grid h-[clamp(64px,6vw,88px)] w-[clamp(64px,6vw,88px)] place-items-center rounded-[22px] bg-accent text-ink max-md:bg-ink max-md:text-accent">
        <Glyph name={(c.glyph || "burst") as GlyphName} className="h-[52%] w-[52%] !text-current" />
      </div>
      {image && (
        <Img src={image} alt="" blur={false} sizes="(min-width: 768px) 26vw, 256px" className={`pointer-events-none z-0 w-auto object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,.25)] md:absolute md:right-[2%] md:h-[88%] md:object-right-bottom max-md:mx-auto max-md:h-64 ${illustration ? "md:max-w-[47%] md:bottom-[3%]" : "md:max-w-[52%] md:bottom-0"}`} />
      )}
      <h3 className="relative z-10 font-display text-[clamp(2rem,3.6vw,3.4rem)] font-semibold uppercase leading-[0.92] tracking-[-0.04em] md:max-w-[56%]">{c.title}</h3>
      <p className="relative z-10 text-[1.05rem] leading-[1.5] text-ink/80 md:max-w-[52%] md:text-[1.15rem]">{c.description}</p>
      <ul className="relative z-10 mt-auto flex flex-wrap gap-2 md:max-w-[54%]">
        {arr(c.tags).map((t) => <li key={t} className="rounded-[14px] bg-ink px-3 py-2 text-[13px] font-semibold text-paper">{t}</li>)}
      </ul>
    </div>
  );
}

/** JAB "What I build": tiles (left) drive the paper detail card (right). Mobile: stacked cards. */
export default function Capabilities({ caps }: { caps: Cap[] }) {
  const [i, setI] = useState(0);
  return (
    <>
      <div className="hidden grid-cols-4 gap-3 md:grid">
        <div className="col-span-2 grid auto-rows-fr grid-cols-2 gap-3">
          {caps.map((c, k) => (
            <button key={c.title} onClick={() => setI(k)} onMouseEnter={() => setI(k)} aria-expanded={i === k}
              className={`flex min-h-[clamp(180px,17vw,300px)] flex-col justify-between gap-7 rounded-[24px] border p-[clamp(18px,2vw,26px)] text-left transition-[background,border-color,color,transform] duration-300 hover:-translate-y-0.5 ${
                i === k ? "border-accent bg-accent text-ink" : "border-line bg-tile text-paper hover:border-paper"}`}>
              <Glyph name={(c.glyph || "burst") as GlyphName} className={`h-14 w-14 ${i === k ? "!text-ink" : ""}`} />
              <span className="font-display text-[clamp(1.05rem,1.9vw,2rem)] font-semibold uppercase leading-[0.95] tracking-[-0.04em] [text-wrap:balance]">{c.title}</span>
            </button>
          ))}
        </div>
        <div className="col-span-2">
          <AnimatePresence mode="wait">
            <motion.div key={i} className="h-full" initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
              <Card c={caps[i]} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <div className="grid gap-4 md:hidden">
        {caps.map((c) => (
          <motion.div key={c.title} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.7 }}>
            <Card c={c} />
          </motion.div>
        ))}
      </div>
    </>
  );
}
