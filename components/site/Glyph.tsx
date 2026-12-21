// Original geometric glyphs used inline with text (lime by default).
export type GlyphName = "burst" | "plus" | "clover" | "spark" | "ring" | "atom" | "pinwheel" | "dots" | "play" | "quad" | "asterisk" | "globe";

const paths: Record<GlyphName, React.ReactNode> = {
  burst: (
    <path d="M50 2l7.6 18.4L76 9.2l-3.8 19.6L92 33l-13.4 14.9L96 60l-19.6 3.4 2.2 19.8L60.4 75 50 92 39.6 75l-18.2 8.2 2.2-19.8L4 60l17.4-12.1L8 33l19.8-4.2L24 9.2l18.4 11.2z" />
  ),
  plus: <path d="M36 4h28v32h32v28H64v32H36V64H4V36h32z" />,
  clover: (
    <>
      <circle cx="50" cy="27" r="23" /><circle cx="50" cy="73" r="23" /><circle cx="27" cy="50" r="23" /><circle cx="73" cy="50" r="23" />
    </>
  ),
  spark: <path d="M50 0c4 30 16 42 50 50-34 8-46 20-50 50C46 70 34 58 0 50 34 42 46 30 50 0z" />,
  ring: <path fillRule="evenodd" d="M8 8h84v84H8zM30 30v40h40V30z" />,
  atom: (
    <g fill="none" stroke="currentColor" strokeWidth="7">
      <ellipse cx="50" cy="50" rx="44" ry="17" />
      <ellipse cx="50" cy="50" rx="44" ry="17" transform="rotate(60 50 50)" />
      <ellipse cx="50" cy="50" rx="44" ry="17" transform="rotate(120 50 50)" />
      <circle cx="50" cy="50" r="7" fill="currentColor" stroke="none" />
    </g>
  ),
  pinwheel: <path d="M50 50V4h46zM50 50h46v46zM50 50v46H4zM50 50H4V4z" />,
  dots: (
    <>
      {[16, 50, 84].flatMap((y) => [16, 50, 84].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="14" />))}
    </>
  ),
  play: <path d="M4 14l30 36-30 36zM36 14l30 36-30 36zM68 14l28 36-28 36z" />,
  quad: <path d="M48 4v44H4A44 44 0 0 1 48 4zm4 0a44 44 0 0 1 44 44H52zM4 52h44v44A44 44 0 0 1 4 52zm48 0h44a44 44 0 0 1-44 44z" />,
  asterisk: (
    <g stroke="currentColor" strokeWidth="9" strokeLinecap="round">
      <path d="M50 6v88M6 50h88M19 19l62 62M81 19 19 81" />
    </g>
  ),
  globe: (
    <g fill="none" stroke="currentColor" strokeWidth="6">
      <circle cx="50" cy="50" r="44" /><ellipse cx="50" cy="50" rx="19" ry="44" /><path d="M6 50h88M14 28h72M14 72h72" />
    </g>
  ),
};

export default function Glyph({ name, className = "", title }: { name: GlyphName; className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 100 100" fill="currentColor" aria-hidden={title ? undefined : true} role={title ? "img" : undefined}
      className={`inline-block shrink-0 align-[-0.06em] ${/(^|\s|!)h-/.test(className) ? "" : "h-[0.82em] w-[0.82em]"} ${/(^|\s|!)text-/.test(className) ? "" : "text-accent"} ${className}`}>
      {title && <title>{title}</title>}
      {paths[name]}
    </svg>
  );
}
