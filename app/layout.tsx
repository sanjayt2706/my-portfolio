import type { Metadata } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource/quicksand/500.css";
import "@fontsource/quicksand/600.css";
import "@fontsource/quicksand/700.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";
import { getSettings } from "@/lib/content";

import { origin } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const title = `${s.name ?? "Sanjay T"}: ${s.role ?? "Backend Developer"}`;
  return {
    metadataBase: new URL(origin),
    title: { default: title, template: `%s | ${s.name ?? "Sanjay T"}` },
    description: s.seoDescription,
    openGraph: { title, description: s.seoDescription, type: "website" },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* General Sans 600 sets every display heading (self-hosted, see globals.css). Preload it so the hero H1 doesn't swap late. */}
        <link rel="preload" href="/fonts/general-sans-600.woff2" as="font" type="font/woff2" crossOrigin="" />
      </head>
      <body>{children}</body>
    </html>
  );
}
