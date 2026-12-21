import type { MetadataRoute } from "next";
import { getAll, getSettings } from "@/lib/content";
import { origin } from "@/lib/seo";

export const revalidate = 300;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, settings] = await Promise.all([getAll("projects"), getSettings()]);
  const paths = ["/", "/about", "/work", "/contact"];
  if (settings.showVideo !== false) paths.push("/video");
  if (settings.showPhotos !== false) paths.push("/photography");
  for (const p of projects) {
    if (p.slug && !p.deletedAt) paths.push("/work/" + encodeURIComponent(p.slug));
  }
  return [...new Set(paths)].map(path => ({ url: origin + path }));
}
