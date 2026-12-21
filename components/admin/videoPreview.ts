"use client";
// 5-second muted preview clip, made in the browser with ffmpeg.wasm (single-threaded core, so no
// COOP/COEP headers are needed). The ~31 MB core loads from jsDelivr only when this runs.
import type { FFmpeg } from "@ffmpeg/ffmpeg";

/** Pinned to the core version @ffmpeg/ffmpeg 0.12.15 was built against (its CORE_VERSION). */
const CORE = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.9/dist/esm";
export const PREVIEW_MAX_BYTES = 1024 * 1024;
const MAX_INPUT_BYTES = 600 * 1024 * 1024; // wasm memory: bigger inputs crash the tab

let loading: Promise<FFmpeg> | null = null;
function getFFmpeg(onLog?: (s: string) => void) {
  loading ??= (async () => {
    const [{ FFmpeg }, { toBlobURL }] = await Promise.all([import("@ffmpeg/ffmpeg"), import("@ffmpeg/util")]);
    const ff = new FFmpeg();
    onLog?.("Loading video engine (~31 MB, once)…");
    await ff.load({
      coreURL: await toBlobURL(`${CORE}/ffmpeg-core.js`, "text/javascript"),
      wasmURL: await toBlobURL(`${CORE}/ffmpeg-core.wasm`, "application/wasm"),
    });
    return ff;
  })().catch((e) => { loading = null; throw e; });
  return loading;
}

/**
 * Cut a 5 s, muted, H.264 MP4 (faststart) starting ~1 s in. 720p tall max at CRF 28;
 * if that's over 1 MB, retry at 480p / CRF 32.
 */
export async function makePreview(src: File | string, onStatus: (s: string, progress?: number) => void): Promise<File> {
  const { fetchFile } = await import("@ffmpeg/util");
  if (src instanceof File && src.size > MAX_INPUT_BYTES) throw new Error("Video is over 600 MB: trim it first, or upload a shorter clip as the preview");
  const ff = await getFFmpeg((s) => onStatus(s));
  const onProgress = ({ progress }: { progress: number }) => onStatus("Encoding…", Math.min(1, Math.max(0, progress)));
  ff.on("progress", onProgress);
  try {
    onStatus("Reading video…");
    await ff.writeFile("in", await fetchFile(src));
    for (const [h, crf] of [[720, 28], [480, 32]] as const) {
      onStatus(`Encoding ${h}p…`, 0);
      await ff.exec(["-ss", "1", "-i", "in", "-t", "5", "-an",
        "-vf", `scale=-2:'min(${h},ih)'`, "-c:v", "libx264", "-preset", "veryfast", "-crf", String(crf),
        "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-y", "out.mp4"]);
      const data = (await ff.readFile("out.mp4")) as Uint8Array;
      if (data.byteLength <= PREVIEW_MAX_BYTES || h === 480) {
        if (data.byteLength > PREVIEW_MAX_BYTES) onStatus(`Note: preview is ${(data.byteLength / 1048576).toFixed(1)} MB (over 1 MB)`);
        return new File([new Uint8Array(data)], "preview.mp4", { type: "video/mp4" });
      }
    }
    throw new Error("unreachable");
  } finally {
    ff.off("progress", onProgress);
    await ff.deleteFile("in").catch(() => {});
    await ff.deleteFile("out.mp4").catch(() => {});
  }
}
