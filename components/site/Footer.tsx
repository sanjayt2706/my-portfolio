import Link from "next/link";
import type { Doc } from "@/lib/content";
import CopyEmail from "./CopyEmail";
import FooterCharacter from "./FooterCharacter";

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" fill="currentColor" className="h-[38%] w-[38%]" aria-hidden><path d={d} /></svg>;
const ICONS = {
  linkedin: "M4.98 3.5A2.5 2.5 0 1 1 5 8.5a2.5 2.5 0 0 1-.02-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1V21h-4v-5.1c0-1.22-.02-2.78-1.7-2.78-1.7 0-1.96 1.33-1.96 2.7V21h-4z",
  github: "M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z",
  leetcode: "M13.5 2 5.2 10.3a2.4 2.4 0 0 0 0 3.4l4.9 4.9a2.4 2.4 0 0 0 3.4 0l2.3-2.3-1.4-1.4-2.3 2.3a.4.4 0 0 1-.6 0l-4.9-4.9a.4.4 0 0 1 0-.6l8.3-8.3zM9 12h11v2H9z",
  instagram: "M12 7.3A4.7 4.7 0 1 0 16.7 12 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 3-3 3 3 0 0 1-3 3zm6-7.9a1.1 1.1 0 1 1-1.1-1.1A1.1 1.1 0 0 1 18 7.1zM21.9 7a5.4 5.4 0 0 0-1.5-3.9A5.4 5.4 0 0 0 16.5 1.6C15 1.5 9 1.5 7.5 1.6a5.4 5.4 0 0 0-3.9 1.5A5.4 5.4 0 0 0 2.1 7C2 8.5 2 15.5 2.1 17a5.4 5.4 0 0 0 1.5 3.9 5.4 5.4 0 0 0 3.9 1.5c1.5.1 7.5.1 9 0a5.4 5.4 0 0 0 3.9-1.5 5.4 5.4 0 0 0 1.5-3.9c.1-1.5.1-8.5 0-10zm-2.3 12.6a3 3 0 0 1-1.7 1.7c-1.2.5-4 .4-5.9.4s-4.7.1-5.9-.4a3 3 0 0 1-1.7-1.7c-.5-1.2-.4-4-.4-5.6s-.1-4.4.4-5.6a3 3 0 0 1 1.7-1.7C7.3 6.2 10.1 6.3 12 6.3s4.7-.1 5.9.4a3 3 0 0 1 1.7 1.7c.5 1.2.4 4 .4 5.6s.1 4.4-.4 5.6z",
};

/** JAB "let's talk" + footer, with the standing avatar on the right. */
export default function Footer({ s, character }: { s: Doc; character: string }) {
  const [user, domain = ""] = String(s.email ?? "").split("@");
  const [dName, ...dRest] = domain.split(".");
  const socials = [["linkedin", s.linkedin], ["github", s.github], ["leetcode", s.leetcode], ["instagram", s.instagram]].filter(([, u]) => u) as [keyof typeof ICONS, string][];
  const open = ["Backend / SDE roles", "Internships", "Freelance APIs & sites", "Video editing", "Photography"];
  return (
    <footer id="inquire" className="x relative overflow-hidden bg-ink-deep">
      <div className="wrap relative z-10 pb-10 pt-[clamp(64px,8vw,120px)] md:max-w-[1440px]">
        <div className="md:w-[62%]">
          <h2 className="title-u normal-case"><span className="tu">let&apos;s talk</span></h2>
          <a href={`mailto:${s.email}`} className="mt-[clamp(28px,4vw,56px)] block break-words font-display text-[clamp(1.7rem,5.4vw,5.6rem)] font-semibold leading-[0.95] tracking-[-0.05em] hover:opacity-90">
            {user}<span className="text-accent">@</span><br />{dName}<span className="text-accent">.{dRest.join(".")}</span>
          </a>
          <p className="mt-10 text-lg">I&apos;m open to</p>
          <ul className="mt-2 flex flex-wrap gap-2">{open.map((o) => <li key={o} className="pill pill-line h-9 text-sm font-medium">{o}</li>)}</ul>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <CopyEmail email={s.email} />
            <Link href="/contact" className="pill pill-line pill-lg">Send project details →</Link>
          </div>
          <div className="mt-10 flex gap-3 border-t border-[var(--grid)] pt-10">
            {socials.map(([k, u]) => (
              <a key={k} href={u} target="_blank" rel="noopener" aria-label={k} className="grid h-[clamp(56px,5.6vw,80px)] w-[clamp(56px,5.6vw,80px)] place-items-center rounded-full border border-paper/25 transition-[background,color,border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-accent hover:bg-accent hover:text-ink">
                <Icon d={ICONS[k]} />
              </a>
            ))}
          </div>
          <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--grid)] pt-8 text-paper/60">
            <span>© {new Date().getFullYear()} {String(s.wordmark ?? "sanjay.dev").toUpperCase()}</span>
            <span>{String(s.location ?? "").split(",")[0]} · {s.timezone}</span>
            <Link href="/privacy" className="u-link hover:text-paper">Privacy &amp; analytics</Link>
            <a href="#top" className="u-link hover:text-paper">Back to top ↑</a>
          </div>
        </div>
      </div>
      <FooterCharacter src={character} />
    </footer>
  );
}
