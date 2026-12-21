"use client";
import { motion } from "motion/react";
import Glyph, { type GlyphName } from "./Glyph";

type Tok = { t: string; lime?: boolean; glyph?: GlyphName };
/** "I BUILD [burst] *SECURE APIS*, …" → tokens. *x* = lime, [name] = glyph. */
function parse(s: string): Tok[] {
  const out: Tok[] = [];
  let lime = false;
  for (const part of s.split(/(\[[a-z]+\]|\*)/g).filter(Boolean)) {
    if (part === "*") { lime = !lime; continue; }
    const g = part.match(/^\[([a-z]+)\]$/);
    if (g) { out.push({ t: "", glyph: g[1] as GlyphName }); continue; }
    if (lime) out.push({ t: part.trim(), lime }); // highlighted phrase stays one marker
    else part.split(/\s+/).filter(Boolean).forEach((w) => out.push({ t: w, lime }));
  }
  return out;
}

/** Minimal statement: one line, words rise in, highlighted words get a lime marker sweep, small mono subline. */
export default function Statement({ text, sub }: { text: string; sub?: string }) {
  const toks = parse(text);
  const subs = String(sub ?? "").split("·").map((x) => x.trim()).filter(Boolean);
  const ease = [0.16, 1, 0.3, 1] as const;
  return (
    <section className="x">
      <motion.div initial="hide" whileInView="show" viewport={{ once: true, amount: 0.5 }} className="wrap py-[clamp(88px,12vw,180px)] text-center">
        <p className="mx-auto max-w-[1100px] font-display text-[clamp(2.2rem,5.4vw,5.6rem)] font-semibold uppercase leading-[1.02] tracking-[-0.045em] [text-wrap:balance]">
          {toks.map((t, i) => (
            <span key={i}>
              <span className="inline-block overflow-hidden pb-[0.06em] align-bottom">
                <motion.span className="relative inline-block" variants={{ hide: { y: "105%" }, show: { y: 0 } }} transition={{ duration: 0.9, delay: i * 0.06, ease }}>
                  {t.glyph ? (
                    <motion.span className="inline-block" variants={{ hide: { scale: 0, rotate: -120 }, show: { scale: 1, rotate: 0 } }} transition={{ duration: 1, delay: 0.25 + i * 0.06, ease }}>
                      <Glyph name={t.glyph} className="spin-slow h-[0.7em] w-[0.7em]" />
                    </motion.span>
                  ) : t.lime ? (
                    <span className="relative inline-block whitespace-nowrap px-[0.12em]">
                      <motion.span aria-hidden className="absolute inset-x-0 bottom-[0.08em] top-[0.1em] origin-left rounded-[0.08em] bg-accent"
                        variants={{ hide: { scaleX: 0 }, show: { scaleX: 1 } }} transition={{ duration: 0.8, delay: 0.55 + i * 0.06, ease }} />
                      <motion.span className="relative" variants={{ hide: { color: "#f2f0e8" }, show: { color: "#10110f" } }} transition={{ duration: 0.3, delay: 0.75 + i * 0.06 }}>{t.t}</motion.span>
                    </span>
                  ) : t.t}
                </motion.span>
              </span>{" "}
            </span>
          ))}
        </p>
        {subs.length > 0 && (
          <motion.p variants={{ hide: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }} transition={{ duration: 0.8, delay: 0.9, ease }}
            className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-mono text-[clamp(11px,1vw,13px)] uppercase tracking-[0.16em] text-paper/55">
            {subs.map((x, i) => (
              <span key={x} className="inline-flex items-center gap-4">{i > 0 && <i className="h-1.5 w-1.5 rounded-full bg-accent" />}{x}</span>
            ))}
          </motion.p>
        )}
      </motion.div>
    </section>
  );
}

/** Paragraph with inline [glyph] tokens (no animation). */
export function GlyphText({ text, className }: { text: string; className?: string }) {
  return (
    <p className={className}>
      {text.split(/(\[[a-z]+\])/g).map((p, i) => {
        const m = p.match(/^\[([a-z]+)\]$/);
        return m ? <Glyph key={i} name={m[1] as GlyphName} className="mx-[0.1em]" /> : <span key={i}>{p}</span>;
      })}
    </p>
  );
}
