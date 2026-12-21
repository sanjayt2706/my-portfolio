import { getImageProps, type ImageLoader } from "next/image";
import { preload } from "react-dom";
import { pickWidth, toImage, variantUrl, widthsFor, type ImageValue } from "@/lib/media";

type Props = {
  /** An image field value: ImageValue (variants on storage) or a plain URL string. */
  src: string | ImageValue | null | undefined;
  alt: string;
  /** Required: how wide the image renders, e.g. "(min-width: 768px) 50vw, 100vw". */
  sizes: string;
  className?: string;
  /** LCP image only: eager load + fetchpriority=high + preload. */
  priority?: boolean;
  /** Above the fold but not the LCP image: load immediately, normal priority. */
  eager?: boolean;
  /**
   * Blur placeholder (default on). It stays as the <img> background after load,
   * so turn it off for transparent cut-outs or the blur shows through.
   */
  blur?: boolean;
  draggable?: boolean;
};

/**
 * next/image without the optimizer: a <picture> with an AVIF source and a WebP fallback,
 * both pointing at the variants lib/images.ts generated. Legacy string URLs render a plain <img>.
 */
export default function Img({ src, alt, sizes, className, priority, eager, blur = true, draggable }: Props) {
  const img = toImage(src);
  if (!img) {
    const url = typeof src === "string" ? src : "";
    if (!url) return null;
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt={alt} className={className} draggable={draggable}
      loading={priority || eager ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async" />;
  }

  const avif = variantProps(img, alt, sizes, "avif", { priority }).srcSet;
  const webp = variantProps(img, alt, sizes, "webp", { priority, blur });
  if (eager && !priority) webp.loading = "eager";

  return (
    <picture className="contents">
      <source type="image/avif" srcSet={avif} sizes={sizes} />
      {/* eslint-disable-next-line jsx-a11y/alt-text */}
      <img {...webp} className={className} draggable={draggable} />
    </picture>
  );
}

function variantProps(img: ImageValue, alt: string, sizes: string, format: "avif" | "webp", o: { priority?: boolean; blur?: boolean } = {}) {
  const available = widthsFor(img.width);
  const loader: ImageLoader = ({ width }) => variantUrl(img.src, pickWidth(available, width), format);
  return getImageProps({
    src: img.src, alt, sizes, width: img.width, height: img.height, priority: o.priority, loader,
    placeholder: o.blur && img.blur ? "blur" : "empty", blurDataURL: o.blur ? img.blur : undefined,
  }).props;
}

/**
 * <link rel="preload"> for an LCP image, from a server component. Uses the same srcset as <Img>
 * (AVIF), so the browser reuses the preloaded file instead of downloading a second one.
 */
export function preloadImg(src: string | ImageValue | null | undefined, sizes: string) {
  const img = toImage(src);
  if (img) {
    const { srcSet } = variantProps(img, "", sizes, "avif");
    preload(img.src, { as: "image", type: "image/avif", imageSrcSet: srcSet, imageSizes: sizes, fetchPriority: "high" });
  } else if (typeof src === "string" && src) {
    preload(src, { as: "image", fetchPriority: "high" });
  }
}
