"use client";
import { useEffect, useState } from "react";
import { analyticsDisabled, setAnalyticsOptOut } from "@/lib/analyticsClient";

export default function AnalyticsPreference() {
  const [disabled, setDisabled] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => { setDisabled(analyticsDisabled()); setReady(true); }, []);
  return <div className="space-y-3">
    <p aria-live="polite" className="text-muted">Analytics is {ready ? disabled ? "disabled" : "enabled" : "checking preferences"} in this browser.</p>
    <button type="button" disabled={!ready} className="pill pill-line pill-lg" onClick={() => { setAnalyticsOptOut(!disabled); setDisabled(analyticsDisabled()); }}>{disabled ? "Enable analytics" : "Disable analytics"}</button>
    <p className="text-sm text-muted">Browser Do Not Track and Global Privacy Control signals take priority over this setting.</p>
  </div>;
}
