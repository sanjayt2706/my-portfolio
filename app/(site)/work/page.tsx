import { pageMeta } from "@/lib/seo";
import { getAll, getSettings, lines } from "@/lib/content";
import { WorkMarquee, WorkList } from "@/components/site/WorkRows";
export const metadata = pageMeta("/work", "Software projects", "Explore Sanjay Kundakar’s software projects, including DriveRisk and Aarnav Structura, with architecture notes, demos and GitHub repositories.");
export default async function WorkPage() {
  const [projects, s] = await Promise.all([getAll("projects"), getSettings()]);
  const repos = projects.flatMap((p) => lines(p.repos).map((r) => { const [label, url] = r.split("|").map((x) => x.trim()); return { label, url, project: p.title.split(":")[0] }; }));
  return (
    <section className="x">
      <div className="wrap pb-[clamp(64px,8vw,120px)]">
        <h1 className="title-u mb-[clamp(28px,4vw,56px)] mt-[clamp(32px,5vw,72px)]"><span className="tu">My works</span></h1>
        <WorkMarquee projects={projects as any} />
        <div className="mt-[clamp(28px,4vw,56px)]"><WorkList projects={projects as any} /></div>
        {repos.length > 0 && (
          <div className="mt-[clamp(64px,8vw,120px)]">
            <h2 className="title-u"><span className="tu">On GitHub</span></h2>
            <ul className="mt-[clamp(28px,4vw,56px)] grid gap-3 md:grid-cols-2">
              {repos.map((r) => (
                <li key={r.url} data-reveal>
                  <a href={r.url} target="_blank" rel="noopener" className="dots group flex items-center justify-between gap-4 rounded-[22px] border border-line bg-ink-deep p-5 transition-colors hover:border-accent">
                    <span>
                      <span className="block font-display text-xl font-semibold tracking-[-0.02em]">{r.project}</span>
                      <span className="block text-sm text-paper/60">{r.label}</span>
                      <span className="mt-2 inline-block bg-accent px-1.5 py-0.5 font-mono text-[11px] text-ink">{r.url.replace("https://github.com/", "")}</span>
                    </span>
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-accent text-ink transition-transform duration-500 group-hover:rotate-45">↗</span>
                  </a>
                </li>
              ))}
            </ul>
            {s.github && <div className="mt-8"><a href={s.github} target="_blank" rel="noopener" className="pill pill-line pill-lg">All repositories on GitHub ↗</a></div>}
          </div>
        )}
      </div>
    </section>
  );
}
