"use client";
import { useEffect, useRef } from "react";

/** Text riding a sine wave (SVG textPath), drifting continuously and speeding up with scroll. */
export default function WaveText({ items, label }: { items: string[]; label: string }) {
  const tp = useRef<SVGTextPathElement>(null);
  const txt = useRef<SVGTextElement>(null);

  // sine path wider than the viewBox so text enters/leaves off-screen
  const pts: string[] = [];
  for (let x = -700; x <= 2200; x += 8) pts.push(`${x.toFixed(1)},${(140 + 52 * Math.sin((x / 620) * Math.PI * 2)).toFixed(1)}`);
  const d = `M${pts.join("L")}`;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let off = 0, last = performance.now(), lastY = scrollY, boost = 0, id = 0;
    const loop = (t: number) => {
      const dt = Math.min(64, t - last); last = t;
      const dy = scrollY - lastY; lastY = scrollY;
      boost = boost * 0.92 + Math.abs(dy) * 0.08;
      const total = (txt.current?.getComputedTextLength() ?? 4000) / 2;
      off -= (0.045 + boost * 0.02) * dt;
      if (-off > total) off += total;
      tp.current?.setAttribute("startOffset", `${off}`);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);

  const run = [...items, ...items, ...items, ...items];
  return (
    <div className="wave x overflow-hidden border-b border-[var(--grid)]" role="img" aria-label={label}>
      <svg viewBox="0 0 1424 239" aria-hidden>
        <defs><path id="wave-path" d={d} /></defs>
        <use href="#wave-path" className="wave-guide" />
        <text ref={txt} fontSize="66" dy="-14">
          <textPath ref={tp} href="#wave-path" startOffset="0">
            {run.map((s, i) => (
              <tspan key={i}>
                {s}<tspan className="sep">{"  ✳  "}</tspan>
              </tspan>
            ))}
          </textPath>
        </text>
      </svg>
    </div>
  );
}
