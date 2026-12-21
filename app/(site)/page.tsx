import { pageMeta, profileJson } from "@/lib/seo";
import { Fragment } from "react";
import Link from "next/link";
import { normalizeSections, type SectionKey } from "@/lib/home";
import { getAll, getSettings, lines } from "@/lib/content";
import Hero from "@/components/site/Hero";
import WaveText from "@/components/site/WaveText";
import Statement, { GlyphText } from "@/components/site/Statement";
import AboutBlock from "@/components/site/AboutBlock";
import Capabilities from "@/components/site/Capabilities";
import SkillsBand from "@/components/site/SkillsBand";
import HomeWorks from "@/components/site/HomeWorks";
import ReportBook from "@/components/site/ReportBook";
import LazyVideoTunnel from "@/components/site/LazyVideoTunnel";
import CertGrid from "@/components/site/CertGrid";
import Glyph from "@/components/site/Glyph";
import { FadeUp, RevealLines } from "@/components/site/Reveal";
import { imageList } from "@/lib/media";
import { preloadImg } from "@/components/site/Img";
import { HERO_FALLBACK, HERO_SIZES } from "@/lib/media";

export async function generateMetadata() {
  const s = await getSettings();
  return pageMeta("/", "Sanjay T (Sanjay Kundakar) | " + (s.role || "Backend Developer"),
    s.seoDescription || "Sanjay Kundakar builds backend APIs, full-stack applications and machine learning projects. Explore DriveRisk, Aarnav Structura and his video work.");
}

export default async function Home() {
  const [s, projects, videos, skills, certs, caps, reports] = await Promise.all([
    getSettings(), getAll("projects"), getAll("videos"), getAll("skills"), getAll("certifications"), getAll("capabilities"), getAll("reports"),
  ]);
  const skillWords = skills.flatMap((g) => lines(g.items).map((x) => x.split("|")[0].trim()));
  const statsLines = String(s.statsTitle ?? "").split("|").map((x) => x.trim()).filter(Boolean);
  const tunnelEdits = videos.filter((v) => !/promo/i.test(v.category ?? ""));
  const report = reports.find((r) => r.featured) ?? reports[0]; // featured report, else the first

  const hero = s.heroCharacter || HERO_FALLBACK;
  preloadImg(hero, HERO_SIZES); // LCP: start the download before the client JS runs
  // Home page builder (Admin → Site settings): order + on/off per section, see lib/home.ts.
  const sections: Record<SectionKey, () => React.ReactNode> = {
    hero: () => (
      <>
      <Hero name={s.name} role={s.role} lines={String(s.heroTitle).split("|").map((x) => x.trim())} sub={s.heroSub ?? ""}
        character={hero} badge={s.badge ?? "Available"} words={lines(s.heroWords)} />
      </>
    ),
    wave: () => (
      <>
      <WaveText items={lines(s.wave)} label={lines(s.wave).join(", ")} />
      </>
    ),
    statement: () => (
      <>
      <Statement text={s.statementText ?? ""} sub={s.statementSub} />
      </>
    ),
    about: () => (
      <>
      <AboutBlock title={s.aboutTitle ?? "About"} paragraphs={lines(s.aboutParagraphs).slice(0, 2)} images={imageList(s.aboutImages)} more />
      </>
    ),
    orgs: () => (
      <>
      {/* MARKS */}
      <section className="x bg-ink-deep pb-[clamp(64px,8vw,120px)] pt-[clamp(40px,5vw,72px)]">
        <div className="wrap">
          <div className="mb-8 grid justify-items-center gap-3 text-center">
            <p className="text-xl text-paper/60">Teams and places I&apos;ve built with</p>
            <span className="pill pill-ghost h-8 text-sm"><i className="h-1.5 w-1.5 rounded-full bg-accent" />{lines(s.workedWith).length} orgs · 2023 to now</span>
          </div>
          <ul className="flex flex-wrap items-center justify-center gap-x-[clamp(28px,4.5vw,72px)] gap-y-5">
            {lines(s.workedWith).map((o, i) => {
              const [name, href] = o.split("|").map((x) => x.trim());
              const ext = href?.startsWith("http");
              return (
                <li key={name}>
                  <a href={href || "#"} {...(ext ? { target: "_blank", rel: "noopener" } : {})}
                    className={`group inline-flex items-center gap-1.5 whitespace-nowrap font-display text-[clamp(1.05rem,1.6vw,1.5rem)] font-semibold tracking-[-0.03em] transition-colors hover:text-accent ${i % 2 ? "text-paper/55" : "text-paper"}`}>
                    {name}<span className="text-[0.7em] opacity-0 transition-opacity group-hover:opacity-100">↗</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      </>
    ),
    capabilities: () => (
      <>
      {/* WHAT I BUILD */}
      <section id="capabilities" className="x">
        <div className="wrap pb-[clamp(64px,8vw,120px)]">
          <h2 className="title-u mb-[clamp(28px,4vw,56px)] mt-[clamp(48px,7vw,104px)]"><span className="tu">What I build</span></h2>
          <Capabilities caps={caps as any} />
        </div>
      </section>
      </>
    ),
    skills: () => (
      <>
      <SkillsBand skills={skillWords} />
      </>
    ),
    works: () => (
      <>
      {/* MY WORKS */}
      <section id="work" className="x">
        <div className="wrap"><h2 className="title-u mb-[clamp(12px,2vw,24px)] mt-[clamp(48px,7vw,104px)]"><span className="tu">My works</span></h2></div>
        <HomeWorks projects={projects} />
      </section>
      </>
    ),
    report: () => (
      <>
      {/* REPORT BOOK */}
      {report && (
        <section id="report" className="x overflow-hidden">
          <div className="wrap grid items-center gap-12 py-[clamp(64px,8vw,120px)] md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <div>
              <h2 className="title-u"><span className="tu">The report</span></h2>
              <p className="mt-8 max-w-md text-[clamp(1.1rem,1.5vw,1.35rem)] leading-[1.45] text-paper/85">
                The full write-up of my major project <Glyph name="spark" />: method, architecture and results. Open it and flip through it like a book.
              </p>
              <p className="mt-4 font-mono text-xs uppercase tracking-[0.1em] text-accent">{report.kind} · {report.year}</p>
            </div>
            <ReportBook report={report as any} />
          </div>
        </section>
      )}
      </>
    ),
    certifications: () => (
      <>
      {/* CERTIFICATIONS */}
      <section className="x">
        <div className="wrap py-[clamp(64px,8vw,120px)]">
          <h2 className="title-u"><span className="tu">Certified</span></h2>
          <p className="mb-[clamp(28px,4vw,56px)] mt-8 max-w-xl text-[clamp(1.1rem,1.5vw,1.35rem)] text-paper/70">From IISc hackathons to Google Cloud and NPTEL. Open any one to verify it.</p>
          <CertGrid certs={certs.filter((c) => c.featured).slice(0, 3) as any} compact />
          <div className="mt-10 text-center"><Link href="/about#certifications" className="pill pill-line pill-lg">All {certs.length} certificates →</Link></div>
        </div>
      </section>
      </>
    ),
    edits: () => (
      <>
      {/* EDITS: josesentis tunnel, right here on the home page */}
      {tunnelEdits.length > 0 && (
        <section id="edits" className="x">
          <div className="wrap pt-[clamp(64px,8vw,120px)]">
            <h2 className="title-u"><span className="tu">Edits</span></h2>
            <p className="mt-8 max-w-xl text-[clamp(1.1rem,1.5vw,1.35rem)] text-paper/70">Reels and promos I cut, coloured and scored. Keep scrolling to spin through them; click one for sound.</p>
          </div>
          <LazyVideoTunnel items={tunnelEdits as any} perItemVh={45} label="Edits" />
          <div className="wrap pb-[clamp(64px,8vw,120px)] pt-10 text-center"><Link href="/video" className="pill pill-line pill-lg">See every edit →</Link></div>
        </section>
      )}
      </>
    ),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: profileJson(s) }} />
      {normalizeSections(s.homeSections).filter((x) => x.on).map(({ key }) => <Fragment key={key}>{sections[key]()}</Fragment>)}
    </>
  );
}
