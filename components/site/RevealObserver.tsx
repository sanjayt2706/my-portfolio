"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Adds .is-in to section titles and [data-reveal] blocks as they enter the viewport. */
export default function RevealObserver() {
  const path = usePathname();
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }),
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    const scan = () => document.querySelectorAll(".title-u:not(.is-in), [data-reveal]:not(.is-in)").forEach((el) => io.observe(el));
    scan();
    const t = setTimeout(scan, 900);
    return () => { clearTimeout(t); io.disconnect(); };
  }, [path]);
  return null;
}
