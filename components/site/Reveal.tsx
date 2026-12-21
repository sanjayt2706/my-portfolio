"use client";
import { motion } from "motion/react";

/** Line-mask reveal (slides up from y:110% inside overflow-hidden). */
export function RevealLines({ lines, className, delay = 0, as: Tag = "h2" }: { lines: string[]; className?: string; delay?: number; as?: "h1" | "h2" | "p" }) {
  // Observe the visible wrapper (not the translated line, which is clipped and never "intersects").
  return (
    <Tag className={className}>
      {lines.map((l, i) => (
        <motion.span
          key={i}
          className="block overflow-hidden pb-[0.06em]"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
        >
          <motion.span
            className="block"
            variants={{ hidden: { y: "110%" }, show: { y: 0 } }}
            transition={{ delay: delay + i * 0.08, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            {l}
          </motion.span>
        </motion.span>
      ))}
    </Tag>
  );
}

export function FadeUp({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ delay, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Word-by-word opacity scrub as the paragraph scrolls through view. */
export function ScrubText({ text, className }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <p className={className}>
      {words.map((w, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0.15 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "0px 0px -25% 0px" }}
          transition={{ delay: i * 0.025, duration: 0.4 }}
        >
          {w}{" "}
        </motion.span>
      ))}
    </p>
  );
}
