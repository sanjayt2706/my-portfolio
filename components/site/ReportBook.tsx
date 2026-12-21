"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";

type Report = { title: string; kind?: string; year?: string; team?: string[] | string; guide?: string; abstract?: string; pdf?: string; cover?: string };
const arr = (v: unknown) => (Array.isArray(v) ? v : String(v ?? "").split(",")).map((s) => String(s).trim()).filter(Boolean);

/** Renders PDF pages to images (pdf.js), or placeholder pages until the PDF is uploaded. */
async function buildPages(r: Report, pageW: number): Promise<string[]> {
  if (!r.pdf) return [];
  const pdfjs = await import("pdfjs-dist");
  // Self-hosted worker (bundled by Next), so the CSP never has to allow a CDN.
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
  const doc = await pdfjs.getDocument({ url: r.pdf }).promise;
  const out: string[] = [];
  const max = Math.min(doc.numPages, 80);
  for (let i = 1; i <= max; i++) {
    const page = await doc.getPage(i);
    const vp0 = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale: (pageW * Math.min(2, devicePixelRatio)) / vp0.width });
    const c = document.createElement("canvas");
    c.width = vp.width; c.height = vp.height;
    await page.render({ canvas: c, canvasContext: c.getContext("2d")!, viewport: vp } as any).promise;
    out.push(c.toDataURL("image/jpeg", 0.85));
  }
  return out;
}

function el(tag: string, cls: string, html = "") {
  const d = document.createElement(tag); d.className = cls; d.innerHTML = html; return d;
}
const esc = (s = "") => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

export default function ReportBook({ report }: { report: Report }) {
  const host = useRef<HTMLDivElement>(null);
  const flip = useRef<any>(null);
  const [opened, setOpened] = useState(false);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!opened || !host.current) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      const box = host.current!;
      const w = Math.min(520, Math.floor((box.clientWidth || 900) / (innerWidth < 768 ? 1 : 2)));
      const h = Math.round(w * 1.414);
      const imgs = await buildPages(report, w).catch(() => []);
      if (cancelled) return;
      const book = el("div", "");
      const page = (inner: HTMLElement | string, dark = false) => {
        const p = el("div", `rb-page ${dark ? "rb-dark" : ""}`);
        if (typeof inner === "string") p.innerHTML = inner; else p.appendChild(inner);
        book.appendChild(p);
      };
      // front cover
      page(`<div class="rb-cover"><span class="rb-kind">${esc(report.kind || "Project report")} · ${esc(report.year || "")}</span><h3>${esc(report.title)}</h3><span class="rb-team">${esc(arr(report.team).join(" · "))}</span></div>`, true);
      if (imgs.length) {
        imgs.forEach((src) => page(`<img src="${src}" alt="" style="width:100%;height:100%;object-fit:contain;background:#fff"/>`));
      } else {
        page(`<div class="rb-text"><p class="rb-eyebrow">Abstract</p><p>${esc(report.abstract || "The abstract appears here.")}</p>${report.guide ? `<p class="rb-eyebrow" style="margin-top:2em">Guide</p><p>${esc(report.guide)}</p>` : ""}</div>`);
        page(`<div class="rb-text"><p class="rb-eyebrow">Contents</p><ol><li>Introduction</li><li>Literature survey</li><li>System design</li><li>Implementation</li><li>Results</li><li>Conclusion</li></ol></div>`);
        page(`<div class="rb-text rb-center"><p class="rb-eyebrow">Full report</p><p>The complete PDF opens here, page by page, once it's uploaded in <b>/admin → Project reports</b>.</p></div>`);
      }
      page(`<div class="rb-cover rb-back"><span>sanjay.dev</span></div>`, true);
      if (book.children.length % 2) page(`<div></div>`);
      box.innerHTML = ""; box.appendChild(book);
      const { PageFlip } = await import("page-flip");
      const pf = new PageFlip(book, {
        width: w, height: h, size: "fixed" as any, showCover: true, maxShadowOpacity: 0.45, mobileScrollSupport: true,
        usePortrait: innerWidth < 768, drawShadow: true, flippingTime: 900,
      } as any);
      pf.loadFromHTML(book.querySelectorAll(".rb-page"));
      pf.on("flip", (e: any) => setPage(e.data));
      flip.current = pf;
      setTotal(pf.getPageCount());
      setLoading(false);
      setTimeout(() => pf.flipNext(), 450);
    })();
    return () => { cancelled = true; try { flip.current?.destroy(); } catch {} flip.current = null; };
  }, [opened, report]);

  return (
    <div className="relative">
      <style>{`
        .rb-page{background:#f2f0e8;color:#10110f;overflow:hidden;box-shadow:inset -12px 0 24px -16px rgba(0,0,0,.35)}
        .rb-dark{background:#10110f;color:#f2f0e8}
        .rb-cover{height:100%;display:flex;flex-direction:column;justify-content:space-between;padding:10%;background:linear-gradient(90deg,#c7ff3e 0 6%,transparent 6%)}
        .rb-cover h3{font-family:var(--font-display);font-weight:600;text-transform:uppercase;letter-spacing:-.04em;line-height:.92;font-size:clamp(1.6rem,3vw,2.6rem);padding-left:4%}
        .rb-kind,.rb-team,.rb-eyebrow{font-family:var(--font-mono);font-size:11px;text-transform:uppercase;letter-spacing:.1em;padding-left:4%}
        .rb-back{justify-content:center;align-items:center;font-family:var(--font-display);font-weight:600;font-size:1.4rem}
        .rb-text{padding:12%;font-size:15px;line-height:1.6}.rb-text .rb-eyebrow{padding-left:0;color:#6b6d65;margin-bottom:.8em}
        .rb-text ol{list-style:decimal;padding-left:1.2em;display:grid;gap:.5em}.rb-center{height:100%;display:flex;flex-direction:column;justify-content:center}
      `}</style>

      {!opened ? (
        <motion.button onClick={() => setOpened(true)} data-cursor="OPEN"
          initial={{ rotateY: -18, rotateX: 8 }} whileHover={{ rotateY: -28, scale: 1.02 }} whileInView={{ rotateY: -14 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} style={{ transformPerspective: 1400 }}
          className="group relative mx-auto block aspect-[1/1.414] w-[min(78vw,380px)] rounded-r-[14px] rounded-l-[4px] bg-ink text-left shadow-[30px_40px_80px_rgba(0,0,0,.55)]">
          <span className="absolute inset-y-0 left-0 w-[7%] rounded-l-[4px] bg-accent" />
          <span className="absolute inset-y-[1.5%] right-[-10px] w-[12px] rounded-r-[6px] bg-[repeating-linear-gradient(0deg,#e6e3d8_0_2px,#cfcdc2_2px_3px)]" />
          <span className="absolute inset-0 flex flex-col justify-between p-[12%] pl-[16%]">
            <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-paper/60">{report.kind || "Project report"} · {report.year}</span>
            <span className="font-display text-[clamp(1.6rem,3vw,2.4rem)] font-semibold uppercase leading-[0.92] tracking-[-0.04em] text-paper">{report.title}</span>
            <span className="pill pill-signal h-10 w-fit">Open the book ↗</span>
          </span>
        </motion.button>
      ) : (
        <div>
          <div ref={host} className="mx-auto flex min-h-[420px] w-full max-w-[1060px] justify-center [&>div]:mx-auto" />
          {loading && <p className="mt-4 text-center font-mono text-xs uppercase text-paper/60">Binding pages…</p>}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            <button onClick={() => flip.current?.flipPrev()} className="pill pill-line">← Prev</button>
            <span className="font-mono text-xs text-paper/60">{page + 1} / {total || "–"}</span>
            <button onClick={() => flip.current?.flipNext()} className="pill pill-line">Next →</button>
            {report.pdf && <a href={report.pdf} target="_blank" rel="noopener" className="pill pill-solid">Download PDF</a>}
            <button onClick={() => setOpened(false)} className="pill pill-ghost">Close book</button>
          </div>
        </div>
      )}
    </div>
  );
}
