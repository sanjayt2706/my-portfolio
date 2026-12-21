import Link from "next/link";
import { notFound } from "next/navigation";
import { getAll, getBySlug, lines, tags } from "@/lib/content";
import { RevealLines, FadeUp } from "@/components/site/Reveal";
import { Media } from "@/components/site/ProjectList";
import VideoGallery from "@/components/site/VideoGallery";
import Markdown from "@/components/site/Markdown";
import Img from "@/components/site/Img";
import { imageList, imgSrc } from "@/lib/media";

export async function generateStaticParams() {
  return (await getAll("projects")).map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getBySlug("projects", (await params).slug);
  if (!p) return { title: "Project" };
  const title = p.seoTitle || p.title;
  const description = p.seoDescription || p.oneLiner || undefined;
  // The image itself comes from ./opengraph-image.tsx (file metadata wins over openGraph.images).
  return { title, description, alternates: { canonical: `/work/${p.slug}` }, openGraph: { title, description, type: "article", url: `/work/${p.slug}` }, twitter: { card: "summary_large_image", title, description } };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getBySlug("projects", slug);
  if (!p) notFound();
  const all = await getAll("projects");
  const idx = all.findIndex((x) => x.slug === slug);
  const next = all[(idx + 1) % all.length];
  const gallery = imageList(p.gallery);

  return (
    <article className="pt-[clamp(32px,5vw,72px)]">
      <header className="wrap">
        <p className="eyebrow mb-4"><Link href="/work" className="u-link">Work</Link> / {p.year} · {p.type}</p>
        <RevealLines as="h1" lines={[p.title]} className="display max-w-6xl text-[clamp(2.5rem,7vw,6.5rem)]" />
        <FadeUp delay={0.2}><p className="mt-8 max-w-2xl text-xl text-paper/75">{p.oneLiner}</p></FadeUp>
      </header>

      <dl className="wrap mt-14 grid gap-6 border-y border-line py-6 sm:grid-cols-2 lg:grid-cols-4">
        <div><dt className="eyebrow">Role</dt><dd className="mt-1">{p.role}</dd></div>
        <div><dt className="eyebrow">Year</dt><dd className="mt-1">{p.year}</dd></div>
        <div className="lg:col-span-2"><dt className="eyebrow">Stack</dt>
          <dd className="mt-2 flex flex-wrap gap-2">{tags(p.stack).map((t) => <span key={t} className="rounded-full border hairline px-3 py-1 mono">{t}</span>)}</dd></div>
      </dl>

      <div className="wrap mt-14">
        {p.video ? (
          <VideoGallery items={[{ title: p.title, src: p.video, preview: p.preview, poster: imgSrc(p.cover), aspect: "16:9" }]} />
        ) : (
          <FadeUp><Media p={p as any} className="aspect-[16/9] w-full rounded-[28px]" /></FadeUp>
        )}
      </div>

      <div className="wrap mt-20 grid gap-12 md:grid-cols-[1fr_2fr]">
        <div className="flex flex-col gap-3">
          {p.live && <a href={p.live} target="_blank" rel="noopener" className="btn-roll h-12 w-fit items-center rounded-full bg-accent px-6 font-medium text-ink"><span>Visit live site ↗</span><span>Visit live site ↗</span></a>}
          {lines(p.repos).length > 0 ? (
            <div className="mt-4">
              <p className="mb-3 font-mono text-xs uppercase tracking-[0.1em] text-paper/55">Source code</p>
              <ul className="grid gap-2">
                {lines(p.repos).map((r) => { const [label, url] = r.split("|").map((x) => x.trim()); return (
                  <li key={url}><a href={url} target="_blank" rel="noopener" className="group flex items-center justify-between gap-3 rounded-2xl border border-line px-4 py-3 transition-colors hover:border-accent">
                    <span><span className="block text-sm text-paper/60">{label}</span><span className="font-mono text-xs text-accent">{url.replace("https://github.com/", "")}</span></span>
                    <span className="text-accent transition-transform group-hover:rotate-45">↗</span></a></li>); })}
              </ul>
            </div>
          ) : p.github && <a href={p.github} target="_blank" rel="noopener" className="pill pill-line w-fit">GitHub ↗</a>}
        </div>
        <div>
          <p className="eyebrow mb-6">What I did</p>
          <ul className="space-y-5">
            {lines(p.highlights).map((h, i) => (
              <FadeUp key={i} delay={i * 0.05}><li className="grid grid-cols-[2.5rem_1fr] gap-3 border-t hairline pt-5 text-lg text-paper/85"><span className="mono text-muted">{String(i + 1).padStart(2, "0")}</span>{h}</li></FadeUp>
            ))}
          </ul>
          <Markdown text={p.body} className="mt-12" />
        </div>
      </div>

      {gallery.length > 0 && (
        <div className="wrap mt-20 grid gap-4 md:grid-cols-2">
          {gallery.map((g) => (
            <Img key={imgSrc(g)} src={g} alt="" sizes="(min-width: 768px) 50vw, 100vw" className="h-auto w-full" />
          ))}
        </div>
      )}

      {next && next.slug !== slug && (
        <Link href={`/work/${next.slug}`} data-cursor="NEXT" className="wrap mt-28 block border-t hairline py-16">
          <p className="eyebrow">Next project</p>
          <p className="display mt-3 text-[clamp(2.5rem,8vw,7rem)] text-paper/40 transition-colors hover:text-paper">{next.title} →</p>
        </Link>
      )}
    </article>
  );
}
