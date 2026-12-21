// Shared analytics vocabulary. Raw external URLs, search parameters and user agents
// are deliberately never saved to the analytics collection.
export const SOURCES = ["Instagram", "LinkedIn", "GitHub", "Google", "Bing", "Other search", "WhatsApp", "Facebook", "X", "YouTube", "LeetCode", "Resume", "Email", "Other campaign", "Other referral", "Direct / unknown"] as const;
export type Source = typeof SOURCES[number];
export const EVENTS = ["pageview", "resume_click", "contact_click", "enquiry_success"] as const;
export type AnalyticsEvent = typeof EVENTS[number];

function platform(value: string): Source | undefined {
  const v = value.toLowerCase().trim();
  const names: Record<string, Source> = { instagram: "Instagram", ig: "Instagram", linkedin: "LinkedIn", github: "GitHub", google: "Google", bing: "Bing", whatsapp: "WhatsApp", facebook: "Facebook", fb: "Facebook", x: "X", twitter: "X", youtube: "YouTube", leetcode: "LeetCode", resume: "Resume", cv: "Resume", email: "Email", mail: "Email" };
  return Object.hasOwn(names, v) ? names[v] : undefined;
}

export function trafficSource(utm: string | null, referrer: string, ownHost: string): Source {
  if (utm?.trim()) return platform(utm) ?? "Other campaign";
  if (!referrer) return "Direct / unknown";
  try {
    const host = new URL(referrer).hostname.toLowerCase();
    if (host === ownHost.toLowerCase()) return "Direct / unknown";
    const matches = (domain: string) => host === domain || host.endsWith("." + domain);
    const domains: [string, Source][] = [
      ["instagram.com", "Instagram"], ["linkedin.com", "LinkedIn"], ["lnkd.in", "LinkedIn"],
      ["github.com", "GitHub"], ["bing.com", "Bing"], ["whatsapp.com", "WhatsApp"], ["wa.me", "WhatsApp"],
      ["facebook.com", "Facebook"], ["fb.com", "Facebook"], ["x.com", "X"], ["twitter.com", "X"],
      ["t.co", "X"], ["youtube.com", "YouTube"], ["youtu.be", "YouTube"], ["leetcode.com", "LeetCode"],
      ["duckduckgo.com", "Other search"], ["yahoo.com", "Other search"], ["search.brave.com", "Other search"],
    ];
    if (/(^|\.)google\.(com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(host)) return "Google";
    return domains.find(([domain]) => matches(domain))?.[1] ?? "Other referral";
  } catch { return "Direct / unknown"; }
}

export function publicPath(value: string): boolean {
  return /^\/(?:work(?:\/[a-z0-9_-]{1,100})?|about|contact|video|photography|privacy)?\/?$/i.test(value);
}

export function deviceType(ua: string): "Mobile" | "Tablet" | "Desktop" | "Unknown" {
  if (!ua) return "Unknown";
  if (/ipad|tablet|kindle|silk|android(?!.*mobile)/i.test(ua)) return "Tablet";
  if (/mobile|iphone|ipod|android|windows phone/i.test(ua)) return "Mobile";
  return "Desktop";
}

export function isBot(ua: string) {
  return /bot\b|crawler|spider|headless|preview|facebookexternalhit|slurp|curl|wget|python-requests/i.test(ua);
}
