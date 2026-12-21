"use client";
import { useState } from "react";
import { AnimatePresence } from "motion/react";
import MajorShowcase from "./MajorShowcase";
import { WorkList } from "./WorkRows";
import { Lightbox } from "./VideoGallery";

export default function HomeWorks({ projects }: { projects: any[] }) {
  const major = projects.find((p) => /major/i.test(p.type ?? "")) ?? projects.find((p) => p.video) ?? projects[0];
  const [open, setOpen] = useState(false);
  return (
    <>
      {major && <MajorShowcase p={major} onPlay={major.video ? () => setOpen(true) : undefined} />}
      <div className="wrap mt-[clamp(28px,4vw,56px)] pb-[clamp(64px,8vw,120px)]"><WorkList projects={projects} />
        <div className="mt-10 text-center"><a href="/work" className="pill pill-line pill-lg">All work + GitHub →</a></div></div>
      <AnimatePresence>
        {open && major && <Lightbox items={[{ title: major.title, src: major.video, poster: major.cover, aspect: "9:16", category: "Major project", year: major.year }]} index={0} onClose={() => setOpen(false)} onNav={() => {}} />}
      </AnimatePresence>
    </>
  );
}
