"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { GlyphText } from "./Statement";
import Img from "./Img";
import { imgSrc, type ImageValue } from "@/lib/media";

/** JAB "Design first, then code" block + sticky crossfading workspace photos on the left. */
export default function AboutBlock({ title, paragraphs, images, more }: { title: string; paragraphs: string[]; images: (string | ImageValue)[]; more?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  return (
    <section id="about" className="x">
      <div className="wrap pb-[clamp(64px,8vw,120px)]">
        <h2 className="title-u mb-[clamp(36px,5vw,64px)] mt-[clamp(48px,7vw,100px)] block w-full max-w-[1180px]"><span className="tu">{title}</span></h2>
        <div ref={ref} className="grid gap-10 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14">
          <div className="relative md:sticky md:top-28 md:h-[min(62vh,520px)]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[22px] md:aspect-auto md:h-full">
              {images.map((src, i) => <Frame key={imgSrc(src) + i} src={src} i={i} n={images.length} p={scrollYProgress} />)}
              <span className="absolute bottom-3 left-3 rounded-full bg-ink/70 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-paper/80 backdrop-blur">workspace · after dark</span>
            </div>
          </div>
          <div className="space-y-7 text-[clamp(1.15rem,1.75vw,1.6rem)] leading-[1.45]">
            {paragraphs.map((p, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
                <GlyphText text={p} />
              </motion.div>
            ))}
            {more && <a href="/about" className="pill pill-line pill-lg !text-base">More about me →</a>}
          </div>
        </div>
      </div>
    </section>
  );
}

function Frame({ src, i, n, p }: { src: string | ImageValue; i: number; n: number; p: any }) {
  const seg = 1 / n;
  const opacity = useTransform(p, i === 0 ? [0, 0.1 + seg, 0.15 + seg] : [i * seg, i * seg + 0.06, (i + 1) * seg + 0.08, (i + 1) * seg + 0.12], i === 0 ? [1, 1, 0] : i === n - 1 ? [0, 1, 1, 1] : [0, 1, 1, 0]);
  const scale = useTransform(p, [0, 1], [1.12, 1]);
  return (
    <motion.div style={{ opacity, scale }} className="absolute inset-0">
      <Img src={src} alt="" sizes="(min-width: 768px) 36vw, 100vw" className="h-full w-full object-cover" />
    </motion.div>
  );
}
