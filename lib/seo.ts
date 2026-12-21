import type { Metadata } from "next";
import type { Doc } from "./content";

export const origin = "https://portfolio.sanjayt.website";
export const siteName = "Sanjay T";
export const fullName = "Sanjay Kundakar";
export const portrait = origin + "/media/avatars/mark.webp";

export function pageMeta(path: string, title: string, description: string): Metadata {
  const url = origin + path;
  const label = path === "/" ? title : title + " | " + siteName;
  return {
    title: { absolute: label }, description,
    alternates: { canonical: url },
    openGraph: { title: label, description, siteName, url, type: "website", images: [portrait] },
    twitter: { card: "summary", title: label, description, images: [portrait] },
  };
}

export function handle(value: unknown) {
  try {
    const u = new URL(String(value));
    return u.protocol === "https:" ? u.pathname.split("/").filter(Boolean).pop() : undefined;
  } catch { return undefined; }
}

export function profileJson(s: Doc, about = false) {
  const sameAs = [s.github, s.linkedin, s.leetcode, s.instagram].filter(url => handle(url));
  const person = {
    "@type": "Person", "@id": origin + "/#sanjay", name: fullName,
    alternateName: [...new Set([siteName, "Sanjay T 27", ...sameAs.map(handle).filter(Boolean)])],
    url: origin + "/", jobTitle: s.role || "Backend Developer", image: portrait, sameAs,
  };
  const page = about
    ? { "@type": "ProfilePage", url: origin + "/about", mainEntity: person }
    : { "@type": "WebSite", url: origin + "/", name: siteName, alternateName: fullName, author: person };
  return JSON.stringify({ "@context": "https://schema.org", ...page }).replace(/</g, "\\u003c");
}
