"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Glyph, { type GlyphName } from "./Glyph";
import Img from "./Img";

type NavItem = { href: string; label: string; sub: string };
const GLYPHS: GlyphName[] = ["burst", "quad", "clover", "atom", "spark", "pinwheel", "plus"];
const INDENT = ["0", "0", "0.6em", "1.4em", "0.3em", "0.9em", "0"];

export default function Header({ nav, wordmark, socials, resume, email, location, timezone, avatar, menuImage }: {
  nav: NavItem[]; wordmark: string; resume?: string; email?: string; location?: string; timezone?: string; avatar: string; menuImage: string;
  socials: { github?: string; linkedin?: string; instagram?: string; leetcode?: string };
}) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const [name, dev] = wordmark.split(".");

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const on = () => document.documentElement.classList.toggle("scrolled", scrollY > 40);
    on(); addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    const lenis = (window as any).__lenis;
    if (open) lenis?.stop(); else lenis?.start();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-50">
        <span className="top-fade" aria-hidden />
        <div className="top-wrap flex items-center justify-between gap-4 py-[clamp(14px,1.6vw,22px)] pl-[calc(var(--rail)+12px)] pr-[calc(var(--rail)+12px)]">
          <Link href="/" aria-label={`${wordmark} home`} className="group inline-flex items-center gap-3 font-display text-[clamp(1.4rem,2vw,2rem)] font-bold leading-none tracking-[-0.04em]">
            <Img src={avatar} alt="" eager blur={false} sizes="58px" className="h-[clamp(44px,3.6vw,58px)] w-[clamp(44px,3.6vw,58px)] rounded-full shadow-[0_0_0_1.5px_rgba(242,240,232,.25)] transition-transform duration-500 group-hover:-rotate-[10deg] group-hover:scale-[1.08]" />
            <span className="whitespace-nowrap">{name}<span className="mx-[0.04em] inline-block h-[0.22em] w-[0.22em] rounded-full bg-accent align-[0.02em]" /><b className="font-medium text-paper/55">{dev ?? "dev"}</b></span>
          </Link>
          <div className="flex items-center gap-2.5">
            <Link href="/contact" className="pill pill-signal h-[clamp(44px,3.6vw,56px)] px-[clamp(18px,1.8vw,28px)] text-[clamp(1rem,1.2vw,1.2rem)] max-sm:hidden">Let&apos;s build it</Link>
            <button onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="menu" className="burger relative z-[60] flex h-[clamp(44px,3.6vw,56px)] items-center px-1">
              <span className="sr-only">Menu</span><span className="bars" aria-hidden><i /><i /></span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu" role="dialog" aria-modal="true" aria-label="Site menu"
            className="fixed inset-0 z-40 overflow-hidden bg-ink"
            initial={{ clipPath: "circle(0% at calc(100% - 60px) 48px)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 60px) 48px)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 60px) 48px)" }}
            transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }}
          >
            <motion.img
              src={menuImage} alt="" aria-hidden
              className="pointer-events-none absolute bottom-0 right-[calc(var(--rail)+2vw)] h-[78%] max-w-[40%] object-contain object-right-bottom max-md:hidden"
              initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.25, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            />
            <div className="relative flex h-full flex-col justify-between pl-[calc(var(--rail)+var(--pad))] pr-[calc(var(--rail)+var(--pad))] pb-6 pt-[clamp(84px,13svh,120px)]">
              <nav aria-label="Primary">
                <ul>
                  {[{ href: "/", label: "Home", sub: "" }, ...nav].map((n, i) => {
                    const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
                    return (
                      <li key={n.href} className="overflow-hidden" style={{ paddingLeft: INDENT[i] }}>
                        <motion.div initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ delay: 0.2 + i * 0.06, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
                          <Link href={n.href} className={`group inline-flex items-center gap-[0.25em] font-display text-[clamp(2.1rem,min(8vw,9.6svh),6.4rem)] font-semibold uppercase leading-[1] tracking-[-0.04em] ${active ? "text-accent" : "text-paper hover:text-accent"} transition-colors`}>
                            {n.label}
                            <Glyph name={GLYPHS[i % GLYPHS.length]} className="h-[0.42em] w-[0.42em] transition-transform duration-500 group-hover:rotate-90" />
                          </Link>
                        </motion.div>
                      </li>
                    );
                  })}
                </ul>
              </nav>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
                className="flex flex-wrap items-end justify-between gap-5 border-t border-[var(--grid)] pt-5">
                {email && <a href={`mailto:${email}`} className="font-display text-[clamp(1.3rem,2.6vw,2.4rem)] font-semibold tracking-[-0.03em] hover:text-accent">{email}</a>}
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="pill pill-line h-9 text-sm"><i className="pulse-dot h-1.5 w-1.5 rounded-full bg-accent" />Available</span>
                  {location && <span className="pill pill-line h-9 text-sm">{location} · {timezone}</span>}
                  {socials.linkedin && <a href={socials.linkedin} target="_blank" rel="noopener" className="pill pill-line h-9 text-sm">in</a>}
                  {socials.github && <a href={socials.github} target="_blank" rel="noopener" className="pill pill-line h-9 text-sm">GitHub</a>}
                  {resume && <a href={resume} target="_blank" rel="noopener" className="pill pill-line h-9 text-sm">Resume ↓</a>}
                  <Link href="/contact" className="pill pill-signal h-9 text-sm">Let&apos;s build it</Link>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
