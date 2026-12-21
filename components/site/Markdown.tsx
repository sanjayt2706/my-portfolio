/** Tiny, safe markdown: # headings, - lists, blank-line paragraphs, **bold**, [links](url). No raw HTML. */
function inline(t: string) {
  const parts: React.ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\[(.+?)\]\((https?:\/\/[^\s)]+)\)/g;
  let last = 0, m: RegExpExecArray | null, k = 0;
  while ((m = re.exec(t))) {
    parts.push(t.slice(last, m.index));
    if (m[1]) parts.push(<strong key={k++}>{m[1]}</strong>);
    else parts.push(<a key={k++} href={m[3]} target="_blank" rel="noopener" className="u-link text-accent">{m[2]}</a>);
    last = re.lastIndex;
  }
  parts.push(t.slice(last));
  return parts;
}
export default function Markdown({ text, className }: { text?: string; className?: string }) {
  if (!text) return null;
  const blocks = text.split(/\n{2,}/);
  return (
    <div className={`space-y-5 text-paper/80 leading-relaxed ${className ?? ""}`}>
      {blocks.map((b, i) => {
        const t = b.trim();
        if (t.startsWith("### ")) return <h4 key={i} className="font-display text-xl font-semibold text-paper">{inline(t.slice(4))}</h4>;
        if (t.startsWith("## ")) return <h3 key={i} className="font-display text-2xl font-semibold text-paper">{inline(t.slice(3))}</h3>;
        if (t.startsWith("# ")) return <h2 key={i} className="display text-4xl text-paper">{inline(t.slice(2))}</h2>;
        if (/^[-*] /m.test(t)) return <ul key={i} className="list-disc space-y-2 pl-5">{t.split("\n").map((l, j) => <li key={j}>{inline(l.replace(/^[-*] /, ""))}</li>)}</ul>;
        return <p key={i}>{inline(t)}</p>;
      })}
    </div>
  );
}
