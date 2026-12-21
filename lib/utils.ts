export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
export const pad = (n: number) => String(n).padStart(2, "0");
export const isVideo = (s?: string) => !!s && /\.(mp4|webm|mov|m4v)(\?|$)/i.test(s);
export const ytId = (s?: string) => s?.match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/)?.[1];
