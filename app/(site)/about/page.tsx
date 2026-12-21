import { profileJson, handle, pageMeta } from "@/lib/seo";
import { getAll, getSettings, lines } from "@/lib/content";
import { RevealLines, FadeUp } from "@/components/site/Reveal";
import Markdown from "@/components/site/Markdown";
import Capabilities from "@/components/site/Capabilities";
import SkillsBand from "@/components/site/SkillsBand";
import CertGrid from "@/components/site/CertGrid";
import Section from "@/components/site/Section";
import Img from "@/components/site/Img";
import { imageList } from "@/lib/media";

export const metadata = pageMeta("/about", "About Sanjay Kundakar", "Meet Sanjay T, a backend developer and Computer Science student at MITE. Explore his projects, experience, certifications and social profiles.");

export default async function About() {
  const [s, edu, exp, skills, certs, caps] = await Promise.all([getSettings(), getAll("education"), getAll("experience"), getAll("skills"), getAll("certifications"), getAll("capabilities")]);
  const portraits = imageList(s.portraits);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: profileJson(s, true) }} />
      <section className="wrap pb-10 pt-[clamp(32px,5vw,72px)]">
        <h1 className="title-u"><span className="tu">About Sanjay T</span></h1>
        <div className="mt-16 grid gap-12 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-20">
          {portraits[0] && (
            <FadeUp><Img src={portraits[0]} alt={s.name} sizes="(min-width: 768px) 36vw, 100vw" className="aspect-[4/5] h-auto w-full rounded-[22px] bg-tile object-cover object-top" /></FadeUp>
          )}
          <div>
            <h2 className="mb-4 font-display text-3xl font-semibold">Sanjay Kundakar</h2>
            <Markdown text={s.bioLong} className="text-lg md:text-xl" />
            <div className="mt-10 flex flex-wrap gap-5">
              {s.resume && <a href={s.resume} target="_blank" rel="noopener" className="btn-roll h-12 items-center rounded-full bg-accent px-6 font-medium text-ink"><span>Download resume ↓</span><span>Download resume ↓</span></a>}
              {s.github && <a href={s.github} target="_blank" rel="noopener" className="u-link self-center">GitHub ↗</a>}
              {s.linkedin && <a href={s.linkedin} target="_blank" rel="noopener" className="u-link self-center">LinkedIn ↗</a>}
              {handle(s.leetcode) && <a href={s.leetcode} rel="me" className="u-link self-center">LeetCode · {handle(s.leetcode)}</a>}
              {handle(s.instagram) && <a href={s.instagram} rel="me" className="u-link self-center">Instagram · @{handle(s.instagram)}</a>}
            </div>
          </div>
        </div>
      </section>

      <Section eyebrow="Experience & leadership" title="Experience" className="border-t hairline">
        <div className="grid gap-12">
          {exp.map((e) => (
            <FadeUp key={e.role + e.org}>
              <article className="grid gap-6 border-t hairline pt-8 md:grid-cols-[1fr_2fr]">
                <div>
                  <p className="mono text-muted">{e.period} · {e.kind}</p>
                  <h3 className="mt-2 font-display text-3xl font-semibold tracking-tight">{e.role}</h3>
                  <p className="text-paper/60">{e.link ? <a href={e.link} target="_blank" rel="noopener" className="u-link">{e.org} ↗</a> : e.org}</p>
                </div>
                <div className="grid gap-6 lg:grid-cols-[1fr_auto]">
                  <ul className="space-y-3 text-paper/80">{lines(e.bullets).map((b, i) => <li key={i} className="flex gap-3"><span className="text-accent">→</span>{b}</li>)}</ul>
                  {e.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <Img src={e.image} alt="" sizes="(min-width: 1024px) 288px, 100vw" className="aspect-[4/3] h-auto w-full object-cover lg:w-72" />
                  )}
                </div>
              </article>
            </FadeUp>
          ))}
        </div>
      </Section>

      <Section eyebrow="Education" title="Education" className="border-t hairline">
        <ol className="grid gap-px bg-line md:grid-cols-3">
          {edu.map((e) => (
            <li key={e.level} className="bg-ink p-6 md:p-8">
              <p className="mono text-muted">{e.period}</p>
              <p className="mt-3 font-display text-2xl font-semibold tracking-tight">{e.level}</p>
              <p className="mt-2 text-paper/70">{e.institution}</p>
              <p className="mono text-muted">{e.board}</p>
              {e.score && <p className="mt-4 display text-4xl text-accent">{e.score}</p>}
              {lines(e.highlights).length > 0 && <ul className="mt-4 space-y-1 text-sm text-paper/70">{lines(e.highlights).map((h) => <li key={h}>· {h}</li>)}</ul>}
            </li>
          ))}
        </ol>
      </Section>

      <Section eyebrow="Skills" title="Stack" className="border-t hairline">
        <Capabilities caps={caps as any} />
        <div className="mx-[calc(50%-50vw)] mt-16"><SkillsBand skills={skills.flatMap((g) => lines(g.items).map((x) => x.split("|")[0].trim()))} /></div>
      </Section>

      <Section id="certifications" eyebrow={`Certifications · ${certs.length}`} title="Certifications" className="border-t hairline">
        <CertGrid certs={certs as any} />
      </Section>
    </>
  );
}
