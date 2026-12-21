// Design tokens as JS values, ONLY for renderers that can't read CSS variables (next/og / satori).
// Source of truth is app/globals.css (@theme). Keep these in sync with it.
export const tokens = {
  ink: "#10110f",
  inkDeep: "#0a0b09",
  tile: "#1a1b18",
  paper: "#f2f0e8",
  accent: "#c7ff3e",
  muted: "#9b9d95",
  line: "#2e2f2b",
} as const;
