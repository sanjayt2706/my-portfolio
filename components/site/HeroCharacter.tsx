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
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const start = () => setGo(true);
    if ((window as any).__siteReady) start();
    addEventListener("site:ready", start);
    const t = setTimeout(start, 2600);
    const fade = () => {
      if (!layer.current) return;
      const progress = Math.max(0, scrollY / innerHeight);
      const o = Math.min(1, Math.max(0, (1.05 - progress) / 0.45));
      layer.current.style.setProperty("--turn", (progress * 360) + "deg");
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
          <div className="h-full w-full drop-shadow-[0_40px_50px_rgba(0,0,0,.55)]">{!ready && <div className="absolute inset-0" style={{ transform: "perspective(800px) rotateY(var(--turn, 0deg)) rotateZ(calc(var(--turn, 0deg) * -0.08) )" }}><Img src={LAPTOP_STATIC} alt="" eager blur={false} sizes="44vw" className="hero-bob absolute inset-0 h-full w-full object-contain" /></div>}
            <HeroLaptop onReady={setReady} /></div>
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
