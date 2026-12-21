import Glyph from "./Glyph";
/** JAB lime skills band: rows of words scrolling in alternating directions. */
export default function SkillsBand({ skills }: { skills: string[] }) {
  const rows = 5;
  const per = Math.ceil(skills.length / rows);
  return (
    <section id="skills" aria-label="Skills" className="overflow-hidden bg-accent py-[clamp(24px,3vw,40px)] text-ink">
      <ul className="sr-only">{skills.map((s) => <li key={s}>{s}</li>)}</ul>
      <div aria-hidden className="space-y-1">
        {Array.from({ length: rows }).map((_, r) => {
          const row = skills.slice(r * per, r * per + per);
          const list = row.length ? row : skills.slice(0, per);
          return (
            <div key={r} className={r % 2 ? "mq-rev" : ""}>
              <div className="mq-run flex w-max" style={{ ["--dur" as any]: `${38 + r * 6}s` }}>
                {[...list, ...list, ...list, ...list].map((s, i) => (
                  <span key={i} className="flex items-center whitespace-nowrap font-display text-[clamp(1.6rem,2.7vw,2.6rem)] font-semibold lowercase leading-[1.25] tracking-[-0.035em]">
                    {s}<Glyph name="spark" className="mx-[0.9em] h-[0.35em] w-[0.35em] !text-ink" />
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
