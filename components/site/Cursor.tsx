"use client";
import { useEffect, useRef, useState } from "react";

/** Dot cursor that grows and shows a label over elements with data-cursor="VIEW|PLAY|OPEN". Desktop only. */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;
    setOn(true);
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, id = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      const t = (e.target as HTMLElement)?.closest?.("[data-cursor]") as HTMLElement | null;
      setLabel(t?.dataset.cursor ?? "");
    };
    const loop = () => {
      cx += (x - cx) * 0.2; cy += (y - cy) * 0.2;
      if (ref.current) ref.current.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
      id = requestAnimationFrame(loop);
    };
    addEventListener("pointermove", move);
    id = requestAnimationFrame(loop);
    return () => { removeEventListener("pointermove", move); cancelAnimationFrame(id); };
  }, []);

  if (!on) return null;
  return (
    <div ref={ref} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[90] hidden md:block">
      <div
        className="flex items-center justify-center rounded-full bg-paper text-ink mono font-medium uppercase transition-all duration-300"
        style={{ width: label ? 84 : 10, height: label ? 84 : 10, transitionTimingFunction: "var(--ease-out-expo)", mixBlendMode: label ? "normal" : "difference" }}
      >
        <span className={label ? "opacity-100" : "opacity-0"}>{label}</span>
      </div>
    </div>
  );
}
