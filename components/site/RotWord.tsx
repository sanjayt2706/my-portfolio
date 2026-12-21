"use client";
import { useEffect, useState } from "react";

/** JAB rotating word: slides up out with blur, next slides up in. */
export default function RotWord({ words }: { words: string[] }) {
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<"in" | "leave" | "enter">("in");
  useEffect(() => {
    if (words.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      setPhase("leave");
      setTimeout(() => { setI((v) => (v + 1) % words.length); setPhase("enter"); requestAnimationFrame(() => requestAnimationFrame(() => setPhase("in"))); }, 260);
    }, 2400);
    return () => clearInterval(id);
  }, [words.length]);
  return (
    <span className="relative inline-grid overflow-hidden pb-[0.08em] align-bottom -mb-[0.08em]" aria-hidden>
      <span className={`col-start-1 row-start-1 whitespace-nowrap transition-[transform,opacity,filter] duration-[260ms] ${
        phase === "leave" ? "-translate-y-full opacity-0 blur-[6px]" : phase === "enter" ? "translate-y-full opacity-0 blur-[6px] !duration-0" : ""}`}
        style={{ transitionTimingFunction: "var(--ease)" }}>{words[i]}</span>
    </span>
  );
}
