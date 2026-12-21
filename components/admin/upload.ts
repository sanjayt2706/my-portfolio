"use client";
// Browser-side upload helpers shared by AdminForm, the media library and bulk photo upload.
import type { ImageValue } from "@/lib/media";

const RASTER = /\.(jpe?g|png|webp|avif)$/i;

export type UploadOptions = {
  /** Storage folder (key prefix), e.g. "photos". */
  folder: string;
  /** File name to use (defaults to the File's name). */
  name?: string;
  onProgress?: (p: number) => void;
  /** Remove EXIF/GPS from the stored original (photos). */
  strip?: boolean;
};

/**
 * Upload one file: presigned R2 PUT in production, multipart to public/uploads in local dev.
 * Raster images come back as an ImageValue (AVIF/WebP variants + blur); other files as a URL string.
 */
export async function uploadFile(file: File | Blob, opts: UploadOptions): Promise<string | ImageValue> {
  const name = opts.name ?? (file as File).name ?? "file";
  const type = (file as File).type || "application/octet-stream";
  const pre = await fetch("/api/admin/upload", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ filename: name, type, size: file.size, folder: opts.folder }) });
  if (!pre.ok) throw new Error(await pre.text());
  const info = await pre.json();

  if (info.mode === "r2") {
    await new Promise<void>((res, rej) => {
      const x = new XMLHttpRequest();
      x.open("PUT", info.url);
      x.setRequestHeader("Content-Type", type);
      x.upload.onprogress = (e) => opts.onProgress?.(e.loaded / e.total);
      x.onload = () => (x.status < 300 ? res() : rej(new Error(`Upload failed (${x.status})`)));
      x.onerror = () => rej(new Error("Upload failed: check R2 CORS allows PUT from this site"));
      x.send(file);
    });
    if (!type.startsWith("image/") || !RASTER.test(info.key)) return info.publicUrl;
    const p = await fetch("/api/admin/upload/process", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: info.key, strip: !!opts.strip }) });
    if (!p.ok) {
      if (opts.strip) throw new Error(`Uploaded, but couldn't remove location data: ${await p.text()}`);
      return info.publicUrl; // original is uploaded; it just won't have variants
    }
    return (await p.json()).image;
  }

  const fd = new FormData();
  fd.append("file", file, name);
  fd.append("folder", opts.folder);
  if (opts.strip) fd.append("strip", "1");
  // XHR (not fetch) so local uploads report progress too
  return new Promise((res, rej) => {
    const x = new XMLHttpRequest();
    x.open("POST", "/api/admin/upload");
    x.upload.onprogress = (e) => opts.onProgress?.(e.loaded / e.total);
    x.onload = () => {
      if (x.status >= 300) return rej(new Error(x.responseText || `Upload failed (${x.status})`));
      const out = JSON.parse(x.responseText);
      res(out.image ?? out.publicUrl);
    };
    x.onerror = () => rej(new Error("Upload failed"));
    x.send(fd);
  });
}

/** Run uploads one after another (keeps memory and the process route calm), reporting per-file progress. */
export async function uploadMany<T>(
  files: File[],
  each: (file: File, onProgress: (p: number) => void) => Promise<T>,
  onUpdate: (i: number, state: { progress: number; done?: T; error?: string }) => void,
): Promise<(T | null)[]> {
  const out: (T | null)[] = [];
  for (const [i, f] of files.entries()) {
    try {
      const r = await each(f, (p) => onUpdate(i, { progress: p }));
      onUpdate(i, { progress: 1, done: r });
      out.push(r);
    } catch (e: any) {
      onUpdate(i, { progress: 1, error: e?.message ?? "Failed" });
      out.push(null);
    }
  }
  return out;
}

/** Grab a frame (~1.5 s in) from a video File or URL and upload it as a JPEG poster. */
export async function posterFromVideo(src: string | File, folder: string): Promise<string | ImageValue> {
  const url = typeof src === "string" ? src : URL.createObjectURL(src);
  try {
    const v = document.createElement("video");
    v.crossOrigin = "anonymous"; v.muted = true; v.preload = "auto"; v.src = url;
    await new Promise((r, j) => { v.onloadeddata = r; v.onerror = () => j(new Error("Couldn't load the video (R2 CORS must allow GET)")); });
    v.currentTime = Math.min(1.5, (v.duration || 2) / 3);
    await new Promise((r) => (v.onseeked = r));
    const c = document.createElement("canvas");
    c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext("2d")!.drawImage(v, 0, 0);
    const blob: Blob = await new Promise((r, j) => c.toBlob((b) => (b ? r(b) : j(new Error("Couldn't read a frame"))), "image/jpeg", 0.88));
    return uploadFile(new File([blob], "poster.jpg", { type: "image/jpeg" }), { folder });
  } finally {
    if (typeof src !== "string") URL.revokeObjectURL(url);
  }
}

/** Render page 1 of a PDF (File or URL) and upload it as a JPEG cover. */
export async function coverFromPdf(src: string | File, folder: string): Promise<string | ImageValue> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
  const data = typeof src === "string" ? { url: src } : { data: new Uint8Array(await src.arrayBuffer()) };
  const task = pdfjs.getDocument(data);
  const doc = await task.promise;
  const page = await doc.getPage(1);
  const vp = page.getViewport({ scale: 1600 / page.getViewport({ scale: 1 }).width }); // 1600px wide
  const c = document.createElement("canvas");
  c.width = Math.round(vp.width); c.height = Math.round(vp.height);
  await page.render({ canvas: c, canvasContext: c.getContext("2d")!, viewport: vp }).promise;
  const blob: Blob = await new Promise((r, j) => c.toBlob((b) => (b ? r(b) : j(new Error("Couldn't render the PDF"))), "image/jpeg", 0.88));
  await task.destroy();
  return uploadFile(new File([blob], "cover.jpg", { type: "image/jpeg" }), { folder });
}
