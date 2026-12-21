"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getDef, type Field } from "@/lib/collections";
import { isVideo } from "@/lib/utils";
import { imageList, imgSrc, type ImageValue } from "@/lib/media";
import { normalizeSections, sectionLabel, type SectionSetting } from "@/lib/home";
import { coverFromPdf, posterFromVideo, uploadFile } from "./upload";
import SortableList from "./SortableList";

/** Which field gets an auto-generated poster/cover, per collection. */
const POSTER_FIELD: Record<string, string> = { videos: "poster", projects: "cover" };
/** Source video for the 5 s preview, in order of preference. */
const VIDEO_SOURCES: Record<string, string[]> = { videos: ["src"], projects: ["video"] };

function MediaField({ f, value, onChange, folder, onUploaded }: {
  f: Field; value: any; onChange: (v: any) => void; folder: string;
  /** Called with the original File after a successful upload (poster/cover/preview automation). */
  onUploaded?: (file: File) => void;
}) {
  const [prog, setProg] = useState<number | null>(null);
  const [err, setErr] = useState("");
  const multi = f.type === "images";
  const list = multi ? imageList(value) : [];
  const accept = f.accept ?? (f.type === "video" ? "video/*" : f.type === "file" ? "application/pdf" : "image/*");

  async function pick(files: FileList | null) {
    if (!files?.length) return;
    setErr("");
    try {
      const urls: (string | ImageValue)[] = [];
      for (const [i, file] of Array.from(files).entries()) {
        urls.push(await uploadFile(file, { folder, onProgress: (p) => setProg((i + p) / files.length) }));
      }
      onChange(multi ? [...list, ...urls] : urls[0]);
      if (!multi) onUploaded?.(files[0]);
    } catch (e: any) { setErr(e.message); }
    setProg(null);
  }
  const preview = (v: string | ImageValue) => { const u = imgSrc(v); return (
    isVideo(u) ? <video src={u} muted controls preload="metadata" className="h-28 w-auto bg-black" /> :
    /\.pdf(\?|$)/i.test(u) ? <a href={u} target="_blank" className="u-link mono">PDF ↗</a> :
    // eslint-disable-next-line @next/next/no-img-element
    <img src={u} alt="" className="h-28 w-auto object-cover bg-ink-2" />); };

  return (
    <div className="space-y-3">
      {multi ? (
        <SortableList
          as="div" layout="grid" className="flex flex-wrap gap-3"
          items={list.map((v, i) => ({ v, id: `${imgSrc(v)}#${i}` }))}
          getId={(x) => x.id}
          getLabel={(x) => imgSrc(x.v).split("/").pop() ?? "image"}
          onReorder={(next) => onChange(next.map((x) => x.v))}
          render={(x, handle, i) => (
            <div className="relative">
              {preview(x.v)}
              <div className="mt-1 flex items-center gap-2 mono text-muted">
                {handle}
                <button type="button" onClick={() => onChange(list.filter((_, j) => j !== i))} className="hover:text-error">remove</button>
              </div>
            </div>
          )}
        />
      ) : value ? (
        <div className="flex flex-wrap items-end gap-3">{preview(value)}<button type="button" onClick={() => onChange("")} className="mono text-muted hover:text-error">remove</button></div>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        <label className="cursor-pointer rounded-full border hairline px-4 py-2 text-sm hover:border-accent focus-within:border-accent">
          {multi ? "Upload files" : value ? "Replace" : "Upload"}
          <input type="file" accept={accept} multiple={multi} className="sr-only" onChange={(e) => { pick(e.target.files); e.target.value = ""; }} />
        </label>
        {!multi && <input value={imgSrc(value)} onChange={(e) => onChange(e.target.value)} placeholder="…or paste a URL" aria-label={`${f.label} URL`} className="admin-input max-w-md" />}
      </div>
      {prog !== null && <div className="h-1 w-full max-w-md bg-line"><div className="h-full bg-accent transition-all" style={{ width: `${Math.round(prog * 100)}%` }} /></div>}
      {err && <p className="text-sm text-error">{err}</p>}
    </div>
  );
}

/** Home page builder: drag to reorder, switch to show/hide. */
function SectionsField({ value, onChange }: { value: unknown; onChange: (v: SectionSetting[]) => void }) {
  const list = normalizeSections(value);
  return (
    <SortableList
      items={list} getId={(s) => s.key} getLabel={(s) => sectionLabel(s.key)}
      onReorder={onChange} className="max-w-xl border-t hairline"
      render={(s, handle, i) => (
        <div className="flex items-center gap-3 border-b hairline bg-ink py-2">
          {handle}
          <span className="w-6 mono text-muted">{String(i + 1).padStart(2, "0")}</span>
          <span className={`flex-1 ${s.on ? "" : "text-paper/40 line-through"}`}>{sectionLabel(s.key)}</span>
          <label className="inline-flex cursor-pointer items-center gap-2 mono text-muted">
            <input type="checkbox" checked={s.on} onChange={(e) => onChange(list.map((x) => (x.key === s.key ? { ...x, on: e.target.checked } : x)))}
              className="h-5 w-5 accent-[var(--color-accent)]" aria-label={`Show ${sectionLabel(s.key)}`} />
            {s.on ? "shown" : "hidden"}
          </label>
        </div>
      )}
    />
  );
}

/** "Make 5 s preview" (ffmpeg.wasm) for videos and projects. */
function PreviewMaker({ source, folder, onDone }: { source: File | string | null; folder: string; onDone: (url: string) => void }) {
  const [status, setStatus] = useState("");
  const [pct, setPct] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  async function run() {
    if (!source) return;
    setBusy(true); setStatus("");
    try {
      const { makePreview } = await import("./videoPreview");
      const clip = await makePreview(source, (s, p) => { setStatus(s); setPct(p ?? null); });
      setStatus(`Uploading preview (${(clip.size / 1024).toFixed(0)} KB)…`); setPct(null);
      onDone(String(await uploadFile(clip, { folder, name: "preview.mp4" })));
      setStatus(`Preview ready: ${(clip.size / 1024).toFixed(0)} KB. Save to publish it.`);
    } catch (e: any) { setStatus(`Couldn't make the preview: ${e.message}`); }
    setBusy(false); setPct(null);
  }
  return (
    <div className="mb-6 flex flex-wrap items-center gap-3 border hairline p-4">
      <button type="button" disabled={!source || busy} onClick={run} className="rounded-full border border-accent px-4 py-2 text-sm text-accent disabled:opacity-40">
        {busy ? "Working…" : "Make 5-second preview"}
      </button>
      <span className="mono text-muted" aria-live="polite">{status || (source ? "Muted, ≤ 1 MB, made in your browser." : "Upload the full video first.")}</span>
      {pct !== null && <div className="h-1 w-40 bg-line"><div className="h-full bg-accent" style={{ width: `${Math.round(pct * 100)}%` }} /></div>}
    </div>
  );
}

export default function AdminForm({ collection, id }: { collection: string; id: string }) {
  const def = getDef(collection)!;
  const router = useRouter();
  const isNew = id === "new";
  const [data, setData] = useState<Record<string, any> | null>(isNew ? { status: "published" } : null);
  const [docId, setDocId] = useState<string | null>(isNew ? null : id);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [auto, setAuto] = useState(""); // status of poster/cover automation
  const dirty = useRef(false);
  const pickedVideo = useRef<File | null>(null); // last full video picked, for the preview maker

  useEffect(() => {
    if (isNew) return;
    (async () => {
      if (def.singleton) {
        const r = await fetch(`/api/admin/${collection}`);
        if (!r.ok) { setMsg(await r.text()); setData({}); return; }
        const arr = await r.json();
        setData(arr[0] ?? {}); setDocId(arr[0]?._id ?? null);
      } else {
        const r = await fetch(`/api/admin/${collection}/${id}`);
        if (!r.ok) { setMsg(await r.text()); setData({}); return; }
        setData(await r.json());
      }
    })();
  }, [collection, id, isNew, def.singleton]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty.current) { e.preventDefault(); e.returnValue = ""; } };
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, []);

  const set = (k: string, v: any) => { dirty.current = true; setData((d) => ({ ...(d ?? {}), [k]: v })); setState("idle"); };

  async function save(e?: React.FormEvent) {
    e?.preventDefault();
    setState("saving"); setMsg("");
    const url = def.singleton || !docId ? `/api/admin/${collection}` : `/api/admin/${collection}/${docId}`;
    const r = await fetch(url, { method: def.singleton || !docId ? "POST" : "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    if (!r.ok) { setState("error"); setMsg(await r.text()); return; }
    const saved = await r.json();
    dirty.current = false;
    setState("saved");
    if (!docId && !def.singleton) { setDocId(saved._id); router.replace(`/admin/${collection}/${saved._id}`); }
  }

  if (!data) return <p className="mono text-muted">Loading…</p>;
  const folder = collection;
  const title = data[def.titleField] || (isNew ? `New ${def.singular}` : def.singular);

  /** Automation after an upload: poster from video, cover from PDF (only when the target is empty). */
  async function afterUpload(f: Field, file: File) {
    try {
      const posterField = POSTER_FIELD[collection];
      if (f.type === "video" && posterField && !data?.[posterField]) {
        if ((VIDEO_SOURCES[collection] ?? []).includes(f.name)) pickedVideo.current = file;
        setAuto("Making a poster from the video…");
        set(posterField, await posterFromVideo(file, folder));
        setAuto("Poster generated from the video ✓");
      } else if (f.type === "video" && (VIDEO_SOURCES[collection] ?? []).includes(f.name)) {
        pickedVideo.current = file;
      }
      if (collection === "reports" && f.name === "pdf" && !data?.cover) {
        setAuto("Rendering the first page as the cover…");
        set("cover", await coverFromPdf(file, folder));
        setAuto("Cover made from page 1 of the PDF ✓");
      }
    } catch (e: any) { setAuto(`Automation skipped: ${e.message}`); }
  }

  const input = (f: Field) => {
    const v = data[f.name];
    switch (f.type) {
      case "textarea": return <textarea rows={4} value={v ?? ""} onChange={(e) => set(f.name, e.target.value)} className="admin-input" />;
      case "markdown": return <textarea rows={12} value={v ?? ""} onChange={(e) => set(f.name, e.target.value)} className="admin-input font-mono" placeholder="## Heading&#10;&#10;Paragraph…&#10;&#10;- bullet" />;
      case "number": return <input type="number" value={v ?? ""} onChange={(e) => set(f.name, e.target.value)} className="admin-input max-w-[10rem]" />;
      case "boolean": return (
        <label className="inline-flex cursor-pointer items-center gap-3">
          <input type="checkbox" checked={!!v} onChange={(e) => set(f.name, e.target.checked)} className="h-5 w-5 accent-[var(--color-accent)]" />
          <span className="text-sm text-paper/70">{v ? "Yes" : "No"}</span>
        </label>
      );
      case "select": return (
        <select value={v ?? ""} onChange={(e) => set(f.name, e.target.value)} className="admin-input max-w-xs">
          <option value="">-</option>{f.options!.map((o) => <option key={o}>{o}</option>)}
        </select>
      );
      case "tags": return <input value={Array.isArray(v) ? v.join(", ") : v ?? ""} onChange={(e) => set(f.name, e.target.value)} className="admin-input" placeholder="comma, separated" />;
      case "list": return <textarea rows={Math.max(3, (Array.isArray(v) ? v.length : 1) + 1)} value={Array.isArray(v) ? v.join("\n") : v ?? ""} onChange={(e) => set(f.name, e.target.value)} className="admin-input" placeholder="One per line" />;
      case "sections": return <SectionsField value={v} onChange={(nv) => set(f.name, nv)} />;
      case "image": case "images": case "video": case "file":
        return <MediaField f={f} value={v} onChange={(nv) => set(f.name, nv)} folder={folder} onUploaded={(file) => afterUpload(f, file)} />;
      default: return <input type={f.type === "url" ? "url" : "text"} value={v ?? ""} onChange={(e) => set(f.name, e.target.value)} className="admin-input" />;
    }
  };

  const videoUrl = (VIDEO_SOURCES[collection] ?? []).map((k) => imgSrc(data[k])).find(Boolean) ?? "";
  const posterField = POSTER_FIELD[collection];

  return (
    <form onSubmit={save} className="max-w-4xl">
      <div className="sticky top-0 z-10 -mx-5 mb-8 flex flex-wrap items-center justify-between gap-4 border-b hairline bg-ink/95 px-5 py-4 backdrop-blur md:-mx-10 md:px-10">
        <div>
          {!def.singleton && <Link href={`/admin/${collection}`} className="mono text-muted u-link">← {def.label}</Link>}
          <h1 className="font-display text-3xl font-semibold tracking-tight">{title}</h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="mono text-muted" aria-live="polite">{state === "saving" ? "Saving…" : state === "saved" ? "Saved ✓ · live in a few seconds" : ""}</span>
          <button className="rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-ink">{def.singleton || docId ? "Save" : "Create"}</button>
        </div>
      </div>
      {msg && <p className="mb-6 border border-error/50 bg-error/10 p-3 text-sm" role="alert">{msg}</p>}
      {auto && <p className="mb-6 mono text-muted" role="status">{auto}</p>}

      {posterField && videoUrl && !data[posterField] && (
        <button type="button" className="mb-6 rounded-full border border-accent px-4 py-2 text-sm text-accent"
          onClick={async () => { try { setAuto("Making a poster…"); set(posterField, await posterFromVideo(pickedVideo.current ?? (data.preview || videoUrl), folder)); setAuto("Poster generated ✓"); } catch (e: any) { setAuto(e.message); } }}>
          Generate {posterField} from video
        </button>
      )}
      {VIDEO_SOURCES[collection] && (
        <PreviewMaker source={pickedVideo.current ?? (videoUrl || null)} folder={folder} onDone={(url) => set("preview", url)} />
      )}

      <div className="grid gap-7">
        {def.fields.map((f) => (
          <div key={f.name} className="grid gap-2">
            <label className="text-sm font-medium">{f.label}{f.required && <span className="text-accent"> *</span>}</label>
            {input(f)}
            {f.help && <p className="mono text-muted">{f.help}</p>}
          </div>
        ))}
      </div>
      <div className="mt-10 flex gap-3 border-t hairline pt-6">
        <button className="rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-ink">{def.singleton || docId ? "Save" : "Create"}</button>
        {collection === "enquiries" && data.email && <a href={`mailto:${data.email}?subject=Re: your enquiry`} className="rounded-full border hairline px-5 py-2.5 text-sm">Reply by email</a>}
      </div>
    </form>
  );
}
