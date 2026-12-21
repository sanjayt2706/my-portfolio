"use client";
import { useState } from "react";
export default function CopyEmail({ email, className }: { email: string; className?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <span className={`relative inline-flex ${className ?? ""}`}>
      <button data-analytics="contact_click" onClick={async () => { try { await navigator.clipboard.writeText(email); } catch {} setOk(true); setTimeout(() => setOk(false), 1800); }} className="pill pill-signal pill-lg" aria-label={`Copy ${email}`}>
        {ok ? "Copied ✓" : "Copy email"}
      </button>
      <span aria-live="polite" className="sr-only">{ok ? "Email copied" : ""}</span>
    </span>
  );
}
