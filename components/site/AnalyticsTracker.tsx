"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackAnalytics } from "@/lib/analyticsClient";

export default function AnalyticsTracker({ resume }: { resume?: string }) {
  const pathname = usePathname();
  const lastPath = useRef("");
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    trackAnalytics("pageview", pathname);
  }, [pathname]);
  useEffect(() => {
    const click = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest<HTMLElement>("[data-analytics]");
      if (button?.dataset.analytics === "contact_click") {
        trackAnalytics("contact_click");
        return;
      }
      const link = target.closest<HTMLAnchorElement>("a[href]");
      if (!link) return;
      const href = link.getAttribute("href") ?? "";
      try {
        if (resume && new URL(resume, location.origin).href === link.href) trackAnalytics("resume_click");
        else if (/^(mailto:|tel:)/i.test(href) || /(^|\.)wa\.me$/.test(link.hostname) || (link.origin === location.origin && link.pathname === "/contact")) trackAnalytics("contact_click");
      } catch { /* malformed content links */ }
    };
    document.addEventListener("click", click, { capture: true });
    return () => document.removeEventListener("click", click, { capture: true });
  }, [resume]);
  return null;
}
