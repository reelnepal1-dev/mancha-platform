"use client";

import { useState } from "react";

import { sb } from "@/lib/supabaseBrowser";

const input = "w-full rounded-xl bg-bg px-3 py-2.5 text-sm text-text ring-1 ring-white/10 outline-none focus:ring-primary";

/** "Apply through Mancha": the student's details go to Reel (Admin → Leads) with a code like MN-1001, not straight to the school. */
export function ApplyLead({ course, provider, city }: { course: string; provider: string; city?: string }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const client = sb();
    if (!client) return setErr("Applications are not available right now.");
    setBusy(true);
    setErr(null);
    const { data, error } = await client.rpc("submit_course_lead", {
      p_course: course, p_provider: provider, p_city: city ?? "",
      p_name: String(f.get("name") ?? ""), p_phone: String(f.get("phone") ?? ""),
      p_email: String(f.get("email") ?? ""), p_note: String(f.get("note") ?? ""),
    });
    setBusy(false);
    if (error) return setErr("Please check your name and phone number and try again.");
    setCode(String(data));
  }

  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="rounded-full bg-primary px-3 py-1 font-semibold text-bg">
        Apply through Mancha
      </button>
    );

  if (code)
    return (
      <div className="w-full rounded-xl bg-primary/10 p-3 text-sm text-text ring-1 ring-primary/30">
        <p className="font-semibold text-primary">Application sent. Your code: {code}</p>
        <p className="mt-1 text-muted">Mancha will connect you with {provider} soon. Mention {code} when you join.</p>
      </div>
    );

  return (
    <form onSubmit={submit} className="w-full space-y-2 rounded-xl bg-bg/60 p-3 ring-1 ring-white/10">
      <input name="name" required minLength={2} maxLength={80} placeholder="Your name" className={input} />
      <input name="phone" required inputMode="tel" pattern="[0-9+ -]{7,20}" placeholder="Phone (98XXXXXXXX)" className={input} />
      <input name="email" type="email" maxLength={120} placeholder="Email (optional)" className={input} />
      <textarea name="note" maxLength={500} rows={2} placeholder="Anything we should know? (optional)" className={input} />
      {err && <p className="text-xs text-ticket">{err}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={busy} className="rounded-full bg-primary px-4 py-1.5 font-semibold text-bg disabled:opacity-60">{busy ? "Sending…" : "Send application"}</button>
        <button type="button" onClick={() => setOpen(false)} className="px-2 text-muted">Cancel</button>
      </div>
    </form>
  );
}
