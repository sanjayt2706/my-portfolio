"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * Renders children only once the placeholder comes within `margin` of the viewport.
 * The placeholder takes the same `style` (height) as the real section, so nothing shifts.
 * Once mounted it stays mounted.
 */
export default function LazyMount({ children, style, margin = "600px", className }: {
  children: ReactNode; style?: CSSProperties; margin?: string; className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || show) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShow(true); io.disconnect(); } }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [margin, show]);

  if (show) return <>{children}</>;
  return <div ref={ref} aria-hidden style={style} className={className} />;
}
