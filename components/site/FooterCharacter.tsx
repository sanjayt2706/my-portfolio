"use client";
import { motion } from "motion/react";

/** Rises from the bottom when the footer comes into view, then sways like a wave hello. */
export default function FooterCharacter({ src }: { src: string }) {
  return (
    <motion.div aria-hidden className="pointer-events-none absolute bottom-0 right-[calc(var(--rail)+2vw)] hidden h-[90%] w-[36%] md:block"
      initial={{ y: "70%" }} whileInView={{ y: 0 }} viewport={{ once: false, amount: 0.25 }} transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}>
      <motion.div className="relative h-full w-full origin-bottom" animate={{ rotate: [0, -2.5, 1.5, -2, 0] }} transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" loading="lazy" decoding="async" className="h-full w-full object-contain object-bottom" />
        <motion.span className="absolute left-[2%] top-[12%] rotate-[-8deg] bg-paper px-3.5 py-2 text-base font-semibold text-ink shadow-[0_10px_30px_rgba(0,0,0,.35)]"
          style={{ borderRadius: "var(--radius-bubble)" }}
          initial={{ scale: 0, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: false }} transition={{ delay: 0.6, type: "spring", stiffness: 260, damping: 16 }}>
          Hi there! ✦
        </motion.span>
      </motion.div>
    </motion.div>
  );
}
