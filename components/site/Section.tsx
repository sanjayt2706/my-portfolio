import Link from "next/link";
export default function Section({ id, eyebrow, title, action, children }: {
  id?: string; eyebrow?: string; title?: React.ReactNode; action?: { href: string; label: string }; children: React.ReactNode; className?: string;
}) {
  return (
    <section id={id} className="x">
      <div className="wrap py-[clamp(64px,8vw,120px)]">
        <div className="mb-[clamp(28px,4vw,56px)] flex flex-wrap items-end justify-between gap-4">
          <div>
            {title && <h2 className="title-u"><span className="tu">{title}</span></h2>}
            {eyebrow && <p className="mt-5 font-mono text-xs uppercase tracking-[0.1em] text-paper/55">{eyebrow}</p>}
          </div>
          {action && <Link href={action.href} className="pill pill-line">{action.label} →</Link>}
        </div>
        {children}
      </div>
    </section>
  );
}
