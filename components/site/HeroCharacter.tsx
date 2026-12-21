"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Img from "./Img";
import { HERO_SIZES, LAPTOP_STATIC, type ImageValue } from "@/lib/media";
const HeroLaptop = dynamic(() => import("./HeroLaptop"), { ssr: false });

/**
 * JAB.DEV hero figure + floating laptop: a fixed layer behind the hero copy.
 * Both fall in when the loader lifts, then idle (bob / slow swing). Scrolling fades the layer out.
 */
export default function HeroCharacter({ src, alt }: { src: string | ImageValue; alt: string }) {
  const layer = useRef<HTMLDivElement>(null);
  const [go, setGo] = useState(false);
  const [laptop, setLaptop] = useState(false);
  // 3D only where it's cheap and visible: wide screens with a mouse, motion allowed.
  // Phones / reduced motion get the static render (WebGL setup costs ~1.5s of CPU on mid-range phones).
  // The static image is also the server-rendered default (mode null), so on phones it's in the
  // first HTML and can be the LCP; desktop swaps to 3D after hydration, before the loader lifts.
  const [mode, setMode] = useState<"3d" | "static" | null>(null);
  useEffect(() => {
    const big = window.matchMedia("(min-width: 768px) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setMode(big && !reduce ? "3d" : "static");
  }, []);

  // three.js is the heaviest thing on the page: fetch it only after the loader lifts and the
  // browser is idle, so it never competes with the hero image (LCP) or first input.
  useEffect(() => {
    if (!go || mode !== "3d") return;
    const ric = (window as any).requestIdleCallback as ((cb: () => void, o?: { timeout: number }) => number) | undefined;
    if (ric) { const id = ric(() => setLaptop(true), { timeout: 2000 }); return () => (window as any).cancelIdleCallback(id); }
    const t = setTimeout(() => setLaptop(true), 1200);
    return () => clearTimeout(t);
  }, [go, mode]);

  useEffect(() => {
    const start = () => setGo(true);
    if ((window as any).__siteReady) start();
    addEventListener("site:ready", start);
    const t = setTimeout(start, 2600);
    const fade = () => {
      if (!layer.current) return;
      const o = Math.max(0, 1 - scrollY / (innerHeight * 1.05));
      layer.current.style.opacity = String(o);
      layer.current.style.visibility = o === 0 ? "hidden" : "visible";
    };
    fade(); addEventListener("scroll", fade, { passive: true });
    return () => { removeEventListener("site:ready", start); removeEventListener("scroll", fade); clearTimeout(t); };
  }, []);

  return (
    <div ref={layer} aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* floating laptop, L-shape, centre-left */}
      <div className="absolute left-[27vw] top-[6svh] aspect-square w-[min(30vw,520px)] max-md:left-auto max-md:right-[0vw] max-md:top-[8svh] max-md:w-[44vw] max-md:opacity-60">
        <div className={`hero-drop prop h-full ${go ? "is-go" : ""}`}>
          <div className="h-full w-full drop-shadow-[0_40px_50px_rgba(0,0,0,.55)]">{mode !== "3d" && <Img src={LAPTOP_STATIC} alt="" eager blur={false} sizes="44vw" className="hero-bob h-full w-full object-contain" />}
            {mode === "3d" && laptop && <HeroLaptop />}</div>
        </div>
      </div>
      {/* character */}
      <div className="absolute bottom-[-6svh] right-[max(2vw,calc((100vw-1440px)/2+2vw))] h-[min(98svh,62vw)] max-md:bottom-0 max-md:right-[-14vw] max-md:h-[min(34vh,290px)]">
        <div className={`hero-drop h-full ${go ? "is-go" : ""}`}>
          {/* LCP candidate: the only priority image on the site. Transparent cut-out, so no blur. */}
          <Img src={src} alt={alt} priority blur={false} sizes={HERO_SIZES} className="hero-bob h-full w-auto max-w-none object-contain object-bottom drop-shadow-[0_30px_40px_rgba(242,240,232,.08)]" />
        </div>
      </div>
    </div>
  );
}
