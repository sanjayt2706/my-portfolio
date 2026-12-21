import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import SmoothScroll from "@/components/site/SmoothScroll";
import RevealObserver from "@/components/site/RevealObserver";
import AnalyticsTracker from "@/components/site/AnalyticsTracker";
import { getAll, getSettings } from "@/lib/content";
import { imgSrc } from "@/lib/media";
import { preloadImg } from "@/components/site/Img";
import { AVATAR_FALLBACK, FOOTER_FALLBACK, MENU_FALLBACK } from "@/lib/media";

export const revalidate = 60;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [s, projects, videos, photos, certs] = await Promise.all([
    getSettings(), getAll("projects"), getAll("videos"), getAll("photos"), getAll("certifications"),
  ]);
  const nav = [
    { href: "/work", label: "Work", sub: `${projects.length} projects` },
    ...(s.showVideo !== false ? [{ href: "/video", label: "Edits", sub: `${videos.length} videos` }] : []),
    { href: "/about", label: "About", sub: `${certs.length} certificates` },
    ...(s.showPhotos !== false ? [{ href: "/photography", label: "Frames", sub: `${photos.length} photos` }] : []),
    { href: "/contact", label: "Inquire", sub: "enquiries" },
  ];
  const avatar = imgSrc(s.avatarMark) || AVATAR_FALLBACK;
  preloadImg(avatar, "58px"); // header avatar: visible on every page
  return (
    <div id="top">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:bg-accent focus:px-3 focus:py-2 focus:text-ink">Skip to content</a>
      <div className="rails" aria-hidden />
      <SmoothScroll />
      <RevealObserver />
      <AnalyticsTracker resume={s.resume} />
      <Header nav={nav} wordmark={s.wordmark ?? "sanjay.dev"} email={s.email} location={String(s.location ?? "").split(",")[0]} timezone={s.timezone}
        avatar={avatar} menuImage={imgSrc(s.menuImage) || MENU_FALLBACK}
        socials={{ github: s.github, linkedin: s.linkedin, instagram: s.instagram, leetcode: s.leetcode }} resume={s.resume} />
      <main id="main">{children}</main>
      <Footer s={s} character={imgSrc(s.footerCharacter) || FOOTER_FALLBACK} />
    </div>
  );
}
