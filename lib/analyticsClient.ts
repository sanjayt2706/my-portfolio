"use client";
import { type AnalyticsEvent, type Source, trafficSource, publicPath } from "./analytics";

const VISITOR = "portfolio_visitor_v1";
const SESSION = "portfolio_session_v1";
const OPT_OUT = "portfolio_analytics_opt_out";
const DAY = 86400000;
type BrowserId = { id: string; expires: number };
type Visit = { id: string; last: number; source: Source };
let memoryVisitor: BrowserId | undefined;
let memorySession: Visit | undefined;

function read<T>(store: Storage, key: string): T | undefined {
  try { return JSON.parse(store.getItem(key) ?? "null") ?? undefined; } catch { return undefined; }
}
function write(store: Storage, key: string, value: unknown) {
  try { store.setItem(key, JSON.stringify(value)); } catch { /* private browsing */ }
}
export function analyticsDisabled() {
  if (typeof window === "undefined") return true;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (nav.globalPrivacyControl || nav.doNotTrack === "1") return true;
  try { return localStorage.getItem(OPT_OUT) === "1"; } catch { return false; }
}
export function setAnalyticsOptOut(disabled: boolean) {
  try {
    if (disabled) {
      localStorage.setItem(OPT_OUT, "1");
      localStorage.removeItem(VISITOR);
      sessionStorage.removeItem(SESSION);
    } else localStorage.removeItem(OPT_OUT);
  } catch { /* storage blocked */ }
  memoryVisitor = undefined;
  memorySession = undefined;
}

export function trackAnalytics(event: AnalyticsEvent, path = window.location.pathname) {
  if (analyticsDisabled() || !publicPath(path)) return;
  try {
    const now = Date.now();
    let visitor = read<BrowserId>(localStorage, VISITOR) ?? memoryVisitor;
    if (!visitor || visitor.expires <= now) {
      visitor = { id: crypto.randomUUID(), expires: now + 90 * DAY };
      write(localStorage, VISITOR, visitor);
      memoryVisitor = visitor;
    }
    const utm = new URLSearchParams(location.search).get("utm_source");
    let visit = read<Visit>(sessionStorage, SESSION) ?? memorySession;
    if (!visit || now - visit.last > 30 * 60 * 1000 || (utm && trafficSource(utm, "", location.hostname) !== visit.source)) {
      visit = { id: crypto.randomUUID(), last: now, source: trafficSource(utm, document.referrer, location.hostname) };
    }
    visit.last = now;
    write(sessionStorage, SESSION, visit);
    memorySession = visit;
    const data = JSON.stringify({ id: crypto.randomUUID(), visitor: visitor.id, session: visit.id, event, path, source: visit.source });
    // Non-blocking, same-origin, no personal form fields or full referrers.
    void fetch("/api/analytics", { method: "POST", headers: { "Content-Type": "application/json" }, body: data, keepalive: true }).catch(() => {});
  } catch { /* analytics must never interrupt browsing */ }
}
