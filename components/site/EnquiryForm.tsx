"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { trackAnalytics } from "@/lib/analyticsClient";

const TYPES = ["Hiring / Job role", "Internship", "Freelance web / backend project", "Video editing", "Photography", "Collaboration", "Other"];
const BUDGETS = ["< ₹10k", "₹10k–25k", "₹25k–50k", "₹50k+", "Not sure"];
const TIMELINES = ["ASAP", "2–4 weeks", "1–3 months", "Flexible"];

type Turnstile = { render: (el: HTMLElement, o: Record<string, unknown>) => string; reset: (id: string) => void; remove: (id: string) => void };
declare global { interface Window { turnstile?: Turnstile } }

/** Cloudflare's always-pass TEST key in dev; the real key must be set in production. */
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || (process.env.NODE_ENV === "production" ? "" : "1x00000000000000000000AA");
const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let loader: Promise<Turnstile> | null = null;
function loadTurnstile() {
  loader ??= new Promise<Turnstile>((resolve, reject) => {
    if (window.turnstile) return resolve(window.turnstile);
    const s = Object.assign(document.createElement("script"), { src: SCRIPT, async: true, defer: true });
    s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile missing")));
    s.onerror = () => { loader = null; reject(new Error("turnstile failed to load")); };
    document.head.appendChild(s);
  });
  return loader;
}

/** Spam check widget. It writes its token into a hidden "cf-turnstile-response" input in the form. */
function useTurnstile() {
  const box = useRef<HTMLDivElement>(null);
  const id = useRef<string | null>(null);
  const [status, setStatus] = useState<"pending" | "ready" | "failed">("pending");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!SITE_KEY || !box.current) { setStatus("failed"); return; }
    setStatus("pending");
    let gone = false;
    loadTurnstile().then((t) => {
      if (gone || !box.current || id.current) return;
      id.current = t.render(box.current, { sitekey: SITE_KEY, theme: "dark", size: "flexible", appearance: "always",
        callback: () => { if (!gone) setStatus("ready"); },
        "error-callback": () => { if (!gone) setStatus("failed"); },
        "expired-callback": () => { if (!gone) setStatus("pending"); },
        "timeout-callback": () => { if (!gone) setStatus("failed"); },
      });
    }).catch(() => { if (!gone) setStatus("failed"); });
    return () => { gone = true; if (id.current) window.turnstile?.remove(id.current); id.current = null; };
  }, [attempt]);
  return { box, status, reset: () => {
    setStatus("pending");
    if (!window.turnstile) loader = null;
    setAttempt((n) => n + 1);
  } };
}

export default function EnquiryForm() {
  const [type, setType] = useState(TYPES[0]);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const started = useRef(Date.now());
  const human = useTurnstile();
  const [serverMsg, setServerMsg] = useState("");
  const paid = ["Freelance web / backend project", "Video editing", "Photography"].includes(type);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const errs: Record<string, string> = {};
    if (!fd.name || fd.name.length < 2) errs.name = "Please add your name.";
    if (!/^\S+@\S+\.\S+$/.test(fd.email ?? "")) errs.email = "Enter a valid email.";
    if (!fd.message || fd.message.length < 20) errs.message = "Tell me a bit more (20+ characters).";
    if (!fd.consent) errs.consent = "Please confirm.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    if (human.status !== "ready" || !fd["cf-turnstile-response"]) {
      human.reset();
      return;
    }
    setState("sending"); setServerMsg("");
    try {
      const r = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...fd, elapsed: Date.now() - started.current }) });
      if (!r.ok) {
        // 403 = spam check, 429 = rate limit, 503 = not configured: the server's text explains which.
        setServerMsg(r.status === 400 ? "" : (await r.text()).slice(0, 200));
        throw new Error(String(r.status));
      }
      setState("done");
      trackAnalytics("enquiry_success");
    } catch {
      human.reset(); // Turnstile tokens are single-use
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div aria-live="polite" className="bg-accent p-8 text-ink" style={{ borderRadius: "var(--radius-bubble)" }}>
        <p className="display text-3xl">Got it, thank you.</p>
        <p className="mt-2">I usually reply within 24–48 hours.</p>
      </div>
    );
  }

  const field = "w-full border-b hairline bg-transparent py-3 text-lg outline-none transition-colors focus:border-accent placeholder:text-muted/60";
  const Err = ({ k }: { k: string }) => (errors[k] ? <p className="mt-1 text-sm text-error">{errors[k]}</p> : null);

  return (
    <form onSubmit={submit} noValidate className="grid gap-8" aria-describedby="form-status">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <fieldset>
        <legend className="eyebrow mb-3">What&apos;s this about?</legend>
        <div className="flex flex-wrap gap-2">
          {TYPES.map((t) => (
            <label key={t} className={cn("cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors", type === t ? "border-accent bg-accent text-ink" : "hairline text-paper/70 hover:text-paper")}>
              <input type="radio" name="type" value={t} checked={type === t} onChange={() => setType(t)} className="sr-only" />{t}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-8 md:grid-cols-2">
        <label><span className="eyebrow">Name *</span><input name="name" className={field} placeholder="Your name" /><Err k="name" /></label>
        <label><span className="eyebrow">Email *</span><input name="email" type="email" className={field} placeholder="you@company.com" /><Err k="email" /></label>
        <label><span className="eyebrow">Phone / WhatsApp</span><input name="phone" className={field} placeholder="+91" /></label>
        <label><span className="eyebrow">Company / organisation</span><input name="company" className={field} placeholder="Optional" /></label>
        {paid && (
          <label><span className="eyebrow">Budget</span>
            <select name="budget" className={cn(field, "bg-ink")}>{BUDGETS.map((b) => <option key={b}>{b}</option>)}</select>
          </label>
        )}
        <label><span className="eyebrow">Timeline</span>
          <select name="timeline" className={cn(field, "bg-ink")}>{TIMELINES.map((b) => <option key={b}>{b}</option>)}</select>
        </label>
      </div>
      <label><span className="eyebrow">Message *</span><textarea name="message" rows={5} className={field} placeholder="Role, project, links, anything useful." /><Err k="message" /></label>
      <label className="flex items-start gap-3 text-sm text-paper/80">
        <input type="checkbox" name="consent" value="yes" className="mt-1 accent-[var(--color-accent)]" />
        OK to contact me about this enquiry.
      </label>
      <Err k="consent" />
      <div ref={human.box} className="min-h-0" />
      {human.status !== "ready" && <div role="status" className="text-sm text-paper/80">
        {human.status === "failed" ? "Verification unavailable." : "Waiting for verification."}{" "}
        <button type="button" className="underline" onClick={human.reset}>Retry verification</button>
      </div>}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={state === "sending" || human.status !== "ready"} className="inline-flex h-12 items-center rounded-full bg-accent px-7 font-medium text-ink disabled:opacity-60">
          <span>{state === "sending" ? "Sending…" : "Send enquiry"}</span>
        </button>
        <p id="form-status" aria-live="polite" className="text-sm text-error">{state === "error" ? serverMsg || "Couldn't send. Try again, or email me directly." : ""}</p>
      </div>
    </form>
  );
}
