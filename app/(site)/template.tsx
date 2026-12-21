"use client";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import Img from "@/components/site/Img";
import { HERO_FALLBACK } from "@/lib/media";

/**
 * JAB-style loader + page transition: lime screen, avatar running across with dust and speed lines,
 * wordmark + progress line bottom-left, then the panel lifts away. Long on first visit, short on navigation.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const [phase, setPhase] = useState<"cover" | "leave" | "done">("cover");
  const [dur, setDur] = useState(1.6);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    (window as any).__siteReady = false;
    const first = !sessionStorage.getItem("sv");
    sessionStorage.setItem("sv", "1");
    const ms = reduce ? 150 : first ? 1700 : 650;
    setDur(ms / 1000);
    (window as any).__lenis?.stop();
    window.scrollTo(0, 0);
    const t = setTimeout(() => setPhase("leave"), ms);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      {children}
      {phase !== "done" && (
        <motion.div
          aria-hidden
          className="fixed inset-0 z-[200] overflow-hidden bg-accent text-ink"
          initial={{ y: 0 }}
          animate={phase === "leave" ? { y: "-100%", borderBottomLeftRadius: "50% 12%", borderBottomRightRadius: "50% 12%" } : { y: 0 }}
          transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
          onAnimationComplete={() => { if (phase === "leave") { setPhase("done"); (window as any).__lenis?.start(); } }}
          onAnimationStart={() => { if (phase === "leave") { (window as any).__siteReady = true; window.dispatchEvent(new Event("site:ready")); } }}
        >
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="loader-runner relative">
              <span className="loader-lines" />
              <Img src={HERO_FALLBACK} alt="" eager blur={false} sizes="165px" className="loader-body h-[clamp(130px,20vh,220px)] w-auto" />
              <span className="loader-shadow" />
              <span className="loader-dust" /><span className="loader-dust d2" /><span className="loader-dust d3" />
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-0 flex items-center gap-4 pb-[calc(env(safe-area-inset-bottom)+22px)] pl-[calc(var(--rail)+var(--pad))] pr-[calc(var(--rail)+var(--pad))]">
            <span className="whitespace-nowrap font-display text-xl font-bold tracking-[-0.04em]">sanjay<span className="mx-[0.04em] inline-block h-[0.22em] w-[0.22em] rounded-full bg-ink align-[0.02em]" /><b className="font-medium opacity-55">dev</b></span>
            <span className="relative h-[2px] flex-1 overflow-hidden bg-ink/15">
              <motion.span className="absolute inset-y-0 left-0 bg-ink" initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: dur, ease: [0.65, 0, 0.35, 1] }} />
            </span>
          </div>
        </motion.div>
      )}
    </>
  );
}
