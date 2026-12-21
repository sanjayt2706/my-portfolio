"use client";
import { useRef, useState } from "react";
import { uploadFile, uploadMany } from "./upload";

type Job = { name: string; progress: number; info?: string; error?: string; done?: boolean };
type Exif = { Make?: string; Model?: string; LensModel?: string; FocalLength?: number; FNumber?: number; ExposureTime?: number; ISO?: number; DateTimeOriginal?: Date };

/** 1/250 for fast shutters, 2s for long ones. */
const shutter = (t?: number) => (!t ? "" : t >= 1 ? `${+t.toFixed(1)}s` : `1/${Math.round(1 / t)}`);

/** "Sony ILCE-7M3 · FE 35mm F1.8 · 35mm · f/1.8 · 1/250 · ISO 200" (only the parts that exist). */
export function cameraLine(e: Exif | undefined): string {
  if (!e) return "";
  const make = e.Make?.trim() ?? "";
  const model = e.Model?.trim() ?? "";
  const body = model.toLowerCase().startsWith(make.toLowerCase()) ? model : [make, model].filter(Boolean).join(" ");
  return [
    body,
    e.LensModel?.trim(),
    e.FocalLength ? `${Math.round(e.FocalLength)}mm` : "",
    e.FNumber ? `f/${+e.FNumber.toFixed(1)}` : "",
    shutter(e.ExposureTime),
    e.ISO ? `ISO ${e.ISO}` : "",
  ].filter(Boolean).join(" · ");
}

/** "DSC_0042.jpg" → "" (camera names aren't titles); "sunset-at-kemmangundi.jpg" → "Sunset at kemmangundi". */
function titleFrom(name: string) {
  const base = name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
  if (/^(img|dsc|dscf|pxl|mvimg|dji|gopr|p\d|_mg)\s*\d+/i.test(base) || /^\d+$/.test(base)) return "";
  return base.charAt(0).toUpperCase() + base.slice(1);
}

/**
 * Drop many photos: read EXIF in the browser (camera/lens/settings/year), upload each with
 * location data stripped from the stored original, and create one draft Photo per file.
 */
export default function BulkPhotos({ onDone }: { onDone: () => void }) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function run(list: FileList | File[]) {
    const files = Array.from(list).filter((f) => f.type.startsWith("image/") || /\.hei[cf]$/i.test(f.name));
    if (!files.length) return;
    setJobs(files.map((f) => ({ name: f.name, progress: 0 })));
    const exifr = (await import("exifr")).default;

    await uploadMany(files, async (file, onProgress) => {
      if (/heic|heif/i.test(file.type) || /\.hei[cf]$/i.test(file.name)) throw new Error("HEIC isn't supported by browsers: export as JPEG");
      const exif: Exif | undefined = await exifr.parse(file, ["Make", "Model", "LensModel", "FocalLength", "FNumber", "ExposureTime", "ISO", "DateTimeOriginal"]).catch(() => undefined);
      const src = await uploadFile(file, { folder: "photos", onProgress: (p) => onProgress(p * 0.95), strip: true });
      const doc = {
        title: titleFrom(file.name),
        src,
        camera: cameraLine(exif),
        year: exif?.DateTimeOriginal instanceof Date ? String(exif.DateTimeOriginal.getFullYear()) : "",
        status: "draft", // review titles/categories before they go live
      };
      const r = await fetch("/api/admin/photos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(doc) });
      if (!r.ok) throw new Error(await r.text());
      return doc.camera || "no camera data";
    }, (i, s) => setJobs((j) => j.map((x, k) => (k === i ? { ...x, progress: s.progress, error: s.error, done: s.done !== undefined, info: s.done } : x))));
    onDone();
  }

  return (
    <div className="mb-8 space-y-3">
      <div
        role="button" tabIndex={0} aria-label="Bulk upload photos: drop them here or press Enter to choose"
        onClick={() => input.current?.click()}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.current?.click(); } }}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); run(e.dataTransfer.files); }}
        className={`grid cursor-pointer place-items-center gap-1 border-2 border-dashed p-6 text-center transition-colors ${over ? "border-accent bg-accent/5" : "hairline hover:border-paper/40"}`}
      >
        <p className="font-medium">Bulk upload photos</p>
        <p className="mono text-muted">Camera, lens, settings and year are read from EXIF. Location data is removed. Each photo is saved as a draft.</p>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif,.heic,.heif" multiple className="sr-only"
          onChange={(e) => { if (e.target.files) run(e.target.files); e.target.value = ""; }} />
      </div>
      {jobs.length > 0 && (
        <ul className="space-y-1.5 text-sm" aria-live="polite">
          {jobs.map((j, i) => (
            <li key={i} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4">
              <span className="truncate">{j.name}</span>
              <span className={`mono ${j.error ? "text-error" : j.done ? "text-accent" : "text-muted"}`}>{j.error ?? (j.done ? j.info : `${Math.round(j.progress * 100)}%`)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
