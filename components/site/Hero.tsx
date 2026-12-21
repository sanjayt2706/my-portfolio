"use client";
import Link from "next/link";
import { motion } from "motion/react";
import Glyph, { type GlyphName } from "./Glyph";
import HeroCharacter from "./HeroCharacter";
import RotWord from "./RotWord";
import type { ImageValue } from "@/lib/media";

const ease = [0.16, 1, 0.3, 1] as const;
const LINE_GLYPHS: GlyphName[] = ["ring", "burst", "clover"];

export default function Hero({ name, role, lines, sub, character, badge, words = [] }: {
  name: string; role: string; lines: string[]; sub: string; character: string | ImageValue; badge: string; words?: string[];
}) {
  const subParts = sub.split(/(\[[a-z]+\])/g);
  const last = lines.length - 1;

  const Arrow = () => <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-[0.85em] w-[0.85em] transition-transform duration-500 group-hover:rotate-45" aria-hidden><path d="M4 12 12 4M5 4h7v7" /></svg>;
  const pill = "group pill h-[clamp(56px,4.6vw,80px)] px-[clamp(26px,2.4vw,46px)] text-[clamp(1.05rem,1.4vw,1.55rem)] font-semibold";

  return (
    <section className="relative">
      <HeroCharacter src={character} alt={`${name} avatar`} />

      {/* screen 1: name, a big gap, then the headline sitting low over the figure (JAB) */}
      <div className="wrap relative z-10 flex flex-col">
        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.8, ease }}
          className="pt-[clamp(24px,8svh,110px)] text-[clamp(1.15rem,1.75vw,1.9rem)] max-md:pt-6">
          <b className="font-display font-semibold tracking-[-0.025em]">{name}</b>
          <span className="ml-4 text-paper/60">{role}</span>
        </motion.p>
        <h1 className="mt-[clamp(48px,20svh,220px)] font-display text-[clamp(2.3rem,min(6.4vw,13.5svh),7.6rem)] font-semibold uppercase leading-[0.92] tracking-[-0.045em] max-md:mt-6 max-md:pb-0 md:whitespace-nowrap">
          {lines.map((l, i) => {
            let content: React.ReactNode = l;
            if (i === last && words.length > 1) {
              const m = l.match(/^(.*?)(\S+?)([.!]?)$/);
              if (m) content = <>{m[1]}<RotWord words={words} /><span className="sr-only">{words.join(", ")}</span><span className="text-accent">{m[3] || "."}</span></>;
            }
            return (
              <span key={i} className="block overflow-hidden pb-[0.04em]" style={{ paddingLeft: i === 1 ? "clamp(0.4em, 6vw, 1.3em)" : 0 }}>
                <motion.span className="inline-block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ delay: 0.25 + i * 0.09, duration: 1, ease }}>
                  {content}
                  <motion.span className="ml-[0.18em] inline-block" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.8 + i * 0.12, duration: 0.8, ease }}>
                    <Glyph name={LINE_GLYPHS[i % 3]} className="h-[0.55em] w-[0.55em] align-[0.1em]" />
                  </motion.span>
                </motion.span>
              </span>
            );
          })}
        </h1>
      </div>

      {/* screen 2 (revealed on scroll): line + actions, ring beside the figure */}
      <div className="wrap relative z-10 pb-[clamp(56px,10svh,120px)] pt-[clamp(24px,6svh,72px)] max-md:pb-[min(36vh,300px)]">
        <motion.p initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 0.9, ease }}
          className="max-w-[44rem] text-[clamp(1.2rem,1.9vw,2rem)] leading-[1.45] text-paper/90">
          {subParts.map((p, i) => {
            const m = p.match(/^\[([a-z]+)\]$/);
            return m ? <Glyph key={i} name={m[1] as GlyphName} className="mx-[0.14em]" /> : <span key={i}>{p}</span>;
          })}
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.6 }} transition={{ delay: 0.12, duration: 0.9, ease }} className="mt-[clamp(24px,4svh,44px)] flex flex-wrap gap-3">
          <Link href="#work" className={`${pill} pill-solid`}>View selected work <Arrow /></Link>
          <Link href="/contact" className={`${pill} pill-line`}>Tell me about your project or role</Link>
        </motion.div>

        <Link href="/contact" aria-label={badge}
          className="group absolute right-[calc(var(--rail)+var(--pad)+2vw)] top-[-2svh] z-20 grid h-[clamp(130px,11vw,180px)] w-[clamp(130px,11vw,180px)] place-items-center max-lg:hidden">
          <span className="absolute inset-[6%] rounded-full bg-ink/80" />
          <svg viewBox="0 0 200 200" className="spin-slow absolute inset-0 h-full w-full" aria-hidden>
            <defs><path id="badge-c" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
            <text fill="#f2f0e8" fontSize="17" fontFamily="var(--font-mono)" fontWeight="500">
              <textPath href="#badge-c" textLength="480" lengthAdjust="spacing">{badge.toUpperCase()} ✳</textPath>
            </text>
          </svg>
          <span className="relative grid h-[54%] w-[54%] place-items-center bg-paper text-ink transition-[transform,background] duration-500 group-hover:scale-110 group-hover:bg-accent"
            style={{ clipPath: "polygon(50% 0%,79.39% 9.55%,97.55% 34.55%,97.55% 65.45%,79.39% 90.45%,50% 100%,20.61% 90.45%,2.45% 65.45%,2.45% 34.55%,20.61% 9.55%)" }}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" className="h-[44%] w-[44%] transition-transform duration-500 group-hover:rotate-[135deg]" aria-hidden><path d="M4 12 12 4M5 4h7v7" /></svg>
          </span>
        </Link>
      </div>
    </section>
  );
}
