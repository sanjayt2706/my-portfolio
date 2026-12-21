import { pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/content";
import EnquiryForm from "@/components/site/EnquiryForm";
import CopyEmail from "@/components/site/CopyEmail";
import { RevealLines } from "@/components/site/Reveal";
export const metadata = pageMeta("/contact", "Contact Sanjay Kundakar", "Contact Sanjay T about backend engineering roles, internships, software projects and creative collaborations.");
export default async function Contact() {
  const s = await getSettings();
  return (
    <section className="wrap pb-16 pt-[clamp(32px,5vw,72px)]">
      <h1 className="title-u"><span className="tu">Send project details</span></h1>
      <div className="mt-16 grid gap-16 md:grid-cols-[1fr_2fr]">
        <aside className="space-y-8">
          <div><p className="eyebrow mb-2">Email</p><CopyEmail email={s.email} /></div>
          {s.phone && <div><p className="eyebrow mb-2">Phone / WhatsApp</p><a href={`https://wa.me/${String(s.phone).replace(/\D/g, "")}`} target="_blank" rel="noopener" className="u-link">{s.phone}</a></div>}
          <div><p className="eyebrow mb-2">Based in</p><p>{s.location} · {s.timezone}</p></div>
          <div><p className="eyebrow mb-2">Elsewhere</p>
            <div className="flex flex-col gap-1">
              {s.github && <a className="u-link w-fit" href={s.github} target="_blank" rel="noopener">GitHub ↗</a>}
              {s.linkedin && <a className="u-link w-fit" href={s.linkedin} target="_blank" rel="noopener">LinkedIn ↗</a>}
              {s.instagram && <a className="u-link w-fit" href={s.instagram} target="_blank" rel="noopener">Instagram ↗</a>}
            </div>
          </div>
        </aside>
        <EnquiryForm />
      </div>
    </section>
  );
}
