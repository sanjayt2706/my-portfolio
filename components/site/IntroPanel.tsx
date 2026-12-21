"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

/** JAB.DEV "Hey, I'm …" panel: click / hover cycles through portrait variants. */
export default function IntroPanel({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  if (!images.length) return <div className="aspect-square bg-ink-2 grid place-items-center mono text-muted">Add portraits in /admin → Site settings</div>;
  const next = () => setI((v) => (v + 1) % images.length);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={next}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setTilt({ x: ((e.clientY - r.top) / r.height - 0.5) * -8, y: ((e.clientX - r.left) / r.width - 0.5) * 8 });
        }}
        onMouseLeave={() => setTilt({ x: 0, y: 0 })}
        data-cursor="CLICK"
        aria-label={`Change ${name}'s portrait`}
        className="relative block aspect-square w-full overflow-hidden bg-ink-2"
        style={{ perspective: 800 }}
      >
        <AnimatePresence mode="popLayout">
          <motion.img
            key={images[i]}
            src={images[i]}
            alt={`${name}, portrait ${i + 1}`}
            className="absolute inset-0 h-full w-full object-cover"
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1, rotateX: tilt.x, rotateY: tilt.y }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          />
        </AnimatePresence>
      </button>
      <div className="mt-3 flex items-center justify-between mono text-muted">
        <span>Click the face ↺</span>
        <span>{String(i + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}</span>
      </div>
    </div>
  );
}
