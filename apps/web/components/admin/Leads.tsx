"use client";

import { useCallback, useEffect, useState } from "react";

import { npr } from "@/lib/format";
import { sb } from "@/lib/supabaseBrowser";

import { Btn, Card, Pill, inputCls } from "./ui";

type Lead = {
  id: string; code: string; course: string; provider: string; city: string | null; name: string; phone: string;
  email: string | null; note: string | null; status: string; fee_npr: number | null; commission_npr: number | null;
  admin_note: string | null; created_at: string;
};
const STATUSES = ["new", "sent", "joined", "paid", "lost"] as const;
const TONE: Record<string, "muted" | "lime" | "pink" | "violet"> = { new: "pink", sent: "violet", joined: "lime", paid: "lime", lost: "muted" };

/** Admin → Leads: students who applied for a course through Mancha. */
export function Leads({ log }: { log: (action: string, entity: string, id?: string) => void }) {
  const [rows, setRows] = useState<Lead[]>([]);
  const [filter, setFilter] = useState<string>("open");
  const [err, setErr] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await sb()!.from("course_leads").select("*").order("created_at", { ascending: false }).limit(500);
    if (error) setErr(error.message.includes("course_leads") ? "Run migration 011_course_leads.sql in Supabase first." : error.message);
    else setRows((data as Lead[]) ?? []);
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function save(l: Lead, patch: Partial<Lead>) {
    const { error } = await sb()!.from("course_leads").update(patch).eq("id", l.id);
    if (error) return setErr(error.message);
    log("update", "course_lead", l.id);
    setRows((r) => r.map((x) => (x.id === l.id ? { ...x, ...patch } : x)));
  }

  function copy(l: Lead) {
    const text = `Mancha referral ${l.code}: ${l.name} (${l.phone}${l.email ? ", " + l.email : ""}) wants to join "${l.course}". Please contact them and confirm with code ${l.code} when they join.`;
    void navigator.clipboard?.writeText(text);
    setCopied(l.id);
  }

  const shown = rows.filter((l) => (filter === "open" ? ["new", "sent"].includes(l.status) : filter === "all" ? true : l.status === filter));
  const earned = rows.filter((l) => l.status === "paid").reduce((s, l) => s + (l.commission_npr ?? 0), 0);
  const due = rows.filter((l) => l.status === "joined").reduce((s, l) => s + (l.commission_npr ?? 0), 0);

  return (
    <div className="space-y-4">
      <Card className="text-sm text-muted">
        Students apply on the Learn page and get a code. Copy the message, send it to the school, then mark Joined with your commission once they confirm, and Paid when the school pays you.
        <div className="mt-2 flex flex-wrap gap-4 text-text">
          <span>New: <b>{rows.filter((l) => l.status === "new").length}</b></span>
          <span>Joined (to collect): <b>{npr(due)}</b></span>
          <span>Paid: <b>{npr(earned)}</b></span>
        </div>
      </Card>
      {err && <Card className="text-sm text-ticket">{err}</Card>}
      <div className="flex flex-wrap gap-2">
        {["open", ...STATUSES, "all"].map((f) => (
          <Btn key={f} tone={filter === f ? "primary" : "ghost"} onClick={() => setFilter(f)}>{f}</Btn>
        ))}
      </div>
      {shown.length === 0 && <Card className="text-sm text-muted">No leads here yet.</Card>}
      {shown.map((l) => (
        <Card key={l.id} className="space-y-2 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <b className="text-primary">{l.code}</b>
            <Pill tone={TONE[l.status]}>{l.status}</Pill>
            <span className="text-muted">{new Date(l.created_at).toLocaleString("en-GB", { timeZone: "Asia/Kathmandu", dateStyle: "medium", timeStyle: "short" })}</span>
          </div>
          <p className="font-semibold text-text">{l.course} <span className="font-normal text-muted">· {l.provider}{l.city ? `, ${l.city}` : ""}</span></p>
          <p>
            {l.name} · <a className="text-primary" href={`tel:${l.phone.replace(/[^\d+]/g, "")}`}>{l.phone}</a>
            {l.email && <> · <a className="text-primary" href={`mailto:${l.email}`}>{l.email}</a></>}
          </p>
          {l.note && <p className="text-muted">“{l.note}”</p>}
          <div className="flex flex-wrap items-center gap-2">
            <select className={`${inputCls} w-auto`} value={l.status} onChange={(e) => save(l, { status: e.target.value })}>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <input className={`${inputCls} w-36`} type="number" min={0} placeholder="Course fee (Rs)" defaultValue={l.fee_npr ?? ""}
              onBlur={(e) => save(l, { fee_npr: e.target.value === "" ? null : Math.max(0, Math.round(+e.target.value)) })} />
            <input className={`${inputCls} w-36`} type="number" min={0} placeholder="Commission (Rs)" defaultValue={l.commission_npr ?? ""}
              onBlur={(e) => save(l, { commission_npr: e.target.value === "" ? null : Math.max(0, Math.round(+e.target.value)) })} />
            <Btn onClick={() => copy(l)}>{copied === l.id ? "Copied ✓" : "Copy message for school"}</Btn>
          </div>
          <input className={inputCls} placeholder="Private note" defaultValue={l.admin_note ?? ""} onBlur={(e) => save(l, { admin_note: e.target.value || null })} />
        </Card>
      ))}
    </div>
  );
}
