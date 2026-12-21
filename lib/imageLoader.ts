// Global next/image loader. Real images go through <Img> (components/site/Img.tsx), which passes
// a per-image loader that maps each requested width to a pre-generated R2 variant.
// Anything else is served as-is: the Vercel image optimizer is never used.
export default function passthroughLoader({ src }: { src: string; width: number; quality?: number }) {
  return src;
}
