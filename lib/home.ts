// Home page builder: which sections show, in what order. Stored in settings.homeSections.
import { z } from "zod";

export const HOME_SECTIONS = [
  { key: "hero", label: "Hero" },
  { key: "wave", label: "Wave text" },
  { key: "statement", label: "Big statement" },
  { key: "about", label: "About block" },
  { key: "orgs", label: "Orgs I've built with" },
  { key: "capabilities", label: "What I build (capabilities)" },
  { key: "skills", label: "Skills band" },
  { key: "works", label: "My works" },
  { key: "report", label: "Report flip-book" },
  { key: "certifications", label: "Certifications" },
  { key: "edits", label: "Edits (video tunnel)" },
] as const;

export type SectionKey = (typeof HOME_SECTIONS)[number]["key"];
export type SectionSetting = { key: SectionKey; on: boolean };

const KEYS = HOME_SECTIONS.map((s) => s.key) as [SectionKey, ...SectionKey[]];
export const sectionSettings = z.array(z.object({ key: z.enum(KEYS), on: z.boolean() })).max(50);

export const sectionLabel = (key: SectionKey) => HOME_SECTIONS.find((s) => s.key === key)?.label ?? key;

/**
 * Saved order first (unknown keys and duplicates dropped), then any section that didn't exist
 * when the setting was saved, switched on, in its default position order. So adding a new
 * section to HOME_SECTIONS never hides it or breaks an existing site.
 */
export function normalizeSections(v: unknown): SectionSetting[] {
  const parsed = Array.isArray(v) ? v.filter((x) => sectionSettings.element.safeParse(x).success) as SectionSetting[] : [];
  const seen = new Set<SectionKey>();
  const out: SectionSetting[] = [];
  for (const s of parsed) if (!seen.has(s.key)) { seen.add(s.key); out.push({ key: s.key, on: s.on }); }
  for (const { key } of HOME_SECTIONS) if (!seen.has(key)) out.push({ key, on: true });
  return out;
}
