"use client";
import { useEffect, useRef } from "react";

/**
 * Muted autoplay loop that downloads nothing until it's near the viewport (preload="none", no src),
 * plays only while visible, and stays on the poster for prefers-reduced-motion.
 */
export default function InViewVideo({ src, poster, className }: { src: string; poster?: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (!v.getAttribute("src")) { v.src = src; v.preload = "auto"; }
        v.play().catch(() => {});
      } else v.pause();
    }, { rootMargin: "200px" });
    io.observe(v);
    return () => io.disconnect();
  }, [src]);

  return <video ref={ref} poster={poster} muted loop playsInline preload="none" aria-hidden className={className} />;
}
