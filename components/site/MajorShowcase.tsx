"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useMotionValueEvent } from "motion/react";
import { imgSrc, type ImageValue } from "@/lib/media";

/** Scroll-pinned reveal of the major project's video: card grows to a full stage as you scroll. */
export default function MajorShowcase({ p, onPlay }: { p: { title: string; slug: string; oneLiner?: string; video?: string; preview?: string; cover?: string | ImageValue; stack?: string[] | string; year?: string }; onPlay?: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const bg = useRef<HTMLVideoElement>(null);
  const [sound, setSound] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const scale = useTransform(scrollYProgress, [0.05, 0.55], [0.58, 1]);
  const radius = useTransform(scrollYProgress, [0.05, 0.55], [48, 28]);
  const phoneY = useTransform(scrollYProgress, [0.1, 0.6], [120, 0]);
  const labelsO = useTransform(scrollYProgress, [0.45, 0.62], [0, 1]);
  const titleY = useTransform(scrollYProgress, [0.5, 0.75], [60, 0]);

  // Silent loop = the small preview (falls back to the full video). Nothing downloads until the
  // section is scrolled into (src is attached on first play); the full video with audio loads
  // only when "Sound on" is pressed.
  const loop = p.preview || p.video;
  const src = loop;
  const reduce = useRef(false);
  useEffect(() => { reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches; }, []);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const on = v > 0.08 && v < 0.999;
    [vid.current, bg.current].forEach((el) => {
      if (!el) return;
      if (on && !reduce.current) {
        if (!el.getAttribute("src") && el.dataset.src) el.src = el.dataset.src;
        el.play().catch(() => {});
      } else if (v < 0.05) el.pause();
    });
  });
  useEffect(() => {
    const el = vid.current;
    if (!el) return;
    const want = sound && p.video ? p.video : loop;
    if (want && el.getAttribute("src") !== want && (sound || el.getAttribute("src"))) {
      const t = el.currentTime; el.src = want; el.currentTime = sound ? 0 : t; el.play().catch(() => {});
    }
    el.muted = !sound;
  }, [sound, p.video, loop]);

  const stack = (Array.isArray(p.stack) ? p.stack : String(p.stack ?? "").split(",")).map((s) => s.trim()).filter(Boolean);
  const tags = ["Android app", "FastAPI backend", "XGBoost + SHAP", "Streamlit dashboard"];
  const pos = ["left-0 top-[14%]", "left-[-2%] bottom-[20%]", "right-0 top-[26%]", "right-[-2%] bottom-[10%]"];

  return (
    <div ref={ref} className="relative h-[230vh]">
      <div className="sticky top-0 flex h-[100svh] items-center justify-center overflow-hidden pt-16">
        <motion.div style={{ scale, borderRadius: radius }} className="relative h-[min(80vh,780px)] w-[calc(100%-2*(var(--rail)+var(--pad)))] max-w-[1340px] overflow-hidden bg-tile will-change-transform">
          {src && <video ref={bg} data-src={src} muted loop playsInline preload="none" aria-hidden className="absolute inset-0 h-full w-full scale-125 object-cover opacity-40 blur-3xl" />}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_50%,transparent_20%,rgba(16,17,15,.9)_100%)]" />
          <div className="dots absolute inset-0 opacity-40" />
          <div className="relative grid h-full grid-rows-[minmax(0,1fr)_auto] gap-5 p-[clamp(18px,4vw,56px)] md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:grid-rows-1 md:items-center md:gap-10">
            {/* text (left) */}
            <motion.div style={{ y: titleY, opacity: labelsO }} className="order-2 md:order-1">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent md:text-xs">01 · Major project · {p.year}</p>
              <h3 className="mt-3 font-display text-[clamp(2.4rem,6vw,5.6rem)] font-semibold uppercase leading-[0.9] tracking-[-0.045em]">{p.title.split(":")[0]}</h3>
              {p.title.includes(":") && <p className="mt-2 font-display text-[clamp(1.05rem,1.8vw,1.6rem)] font-medium tracking-[-0.02em] text-paper/85">{p.title.split(":").slice(1).join(":").trim()}</p>}
              <p className="mt-4 max-w-md text-[clamp(.95rem,1.2vw,1.1rem)] leading-[1.5] text-paper/70 max-md:hidden">{p.oneLiner}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                <button onClick={() => setSound((v) => !v)} className="pill pill-line h-11">{sound ? "Mute" : "Sound on"}</button>
                {onPlay && <button onClick={onPlay} className="pill pill-solid h-11">Watch full</button>}
                <Link href={`/work/${p.slug}`} className="pill pill-signal h-11">Case study ↗</Link>
              </div>
            </motion.div>
            {/* phone + labels (right) */}
            <div className="relative order-1 h-full min-h-0 md:order-2">
              <motion.div style={{ y: phoneY }} className="absolute left-1/2 top-1/2 aspect-[9/16] h-[96%] max-h-full -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[30px] border-[5px] border-ink bg-black shadow-[0_40px_80px_rgba(0,0,0,.6)] md:h-[88%]">
                {src ? <video ref={vid} data-src={src} poster={imgSrc(p.cover) || undefined} muted loop playsInline preload="none" className="h-full w-full object-cover" /> :
                  <div className="grid h-full place-items-center p-6 text-center font-mono text-xs text-muted">Add the project video in /admin</div>}
              </motion.div>
              <motion.div style={{ opacity: labelsO }} className="pointer-events-none absolute inset-0 hidden lg:block">
                {tags.map((t, i) => (
                  <span key={t} className={`absolute ${pos[i]} whitespace-nowrap rounded-full border-2 border-accent bg-ink/85 px-3.5 py-1.5 font-display text-[15px] font-semibold text-paper backdrop-blur`}>
                    <i className="mr-2 inline-block h-2 w-2 rounded-full bg-accent align-middle" />{t}
                  </span>
                ))}
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
      <p className="sr-only">Stack: {stack.join(", ")}</p>
    </div>
  );
}
