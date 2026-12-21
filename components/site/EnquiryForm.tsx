"use client";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

const TYPES = ["Hiring / Job role", "Internship", "Freelance web / backend project", "Video editing", "Photography", "Collaboration", "Other"];
const BUDGETS = ["< ₹10k", "₹10k–25k", "₹25k–50k", "₹50k+", "Not sure"];
const TIMELINES = ["ASAP", "2–4 weeks", "1–3 months", "Flexible"];

export default function EnquiryForm() {
  const [type, setType] = useState(TYPES[0]);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const started = useRef(Date.now());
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
    setState("sending");
    try {
      const r = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...fd, elapsed: Date.now() - started.current }) });
      if (!r.ok) throw new Error(await r.text());
      setState("done");
    } catch {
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
      <div className="flex flex-wrap items-center gap-4">
        <button disabled={state === "sending"} className="btn-roll h-12 items-center rounded-full bg-accent px-7 font-medium text-ink disabled:opacity-60">
          <span>{state === "sending" ? "Sending…" : "Send enquiry"}</span><span>{state === "sending" ? "Sending…" : "Send enquiry"}</span>
        </button>
        <p id="form-status" aria-live="polite" className="text-sm text-error">{state === "error" ? "Couldn't send. Try again, or email me directly." : ""}</p>
      </div>
    </form>
  );
}
