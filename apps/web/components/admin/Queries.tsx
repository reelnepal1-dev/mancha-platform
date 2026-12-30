"use client";

import { useCallback, useEffect, useState } from "react";

import { sb } from "@/lib/supabaseBrowser";

import { Btn, Card, Pill, inputCls } from "./ui";

type Q = { id: string; topic: string; name: string; phone: string | null; email: string | null; organisation: string | null; page: string | null; message: string; status: string; admin_note: string | null; created_at: string };

/** Admin → Queries: messages from /contact/. Reply by phone or from your own email. */
export function Queries({ log }: { log: (action: string, entity: string, id?: string) => void }) {
  const [rows, setRows] = useState<Q[]>([]);
  const [filter, setFilter] = useState("new");
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await sb()!.from("queries").select("*").order("created_at", { ascending: false }).limit(500);
    if (error) setErr(error.message.includes("queries") ? "Run migration 013_queries.sql in Supabase first." : error.message);
    else setRows((data as Q[]) ?? []);
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function save(q: Q, patch: Partial<Q>) {
    const { error } = await sb()!.from("queries").update(patch).eq("id", q.id);
    if (error) return setErr(error.message);
    log("update", "query", q.id);
    setRows((r) => r.map((x) => (x.id === q.id ? { ...x, ...patch } : x)));
  }

  const shown = rows.filter((q) => filter === "all" || q.status === filter);
  return (
    <div className="space-y-4">
      {err && <Card className="text-sm text-ticket">{err}</Card>}
      <div className="flex flex-wrap gap-2">
        {["new", "replied", "closed", "all"].map((f) => (
          <Btn key={f} tone={filter === f ? "primary" : "ghost"} onClick={() => setFilter(f)}>
            {f}{f === "new" ? ` (${rows.filter((q) => q.status === "new").length})` : ""}
          </Btn>
        ))}
      </div>
      {shown.length === 0 && <Card className="text-sm text-muted">No messages here.</Card>}
      {shown.map((q) => (
        <Card key={q.id} className="space-y-2 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone={q.status === "new" ? "pink" : q.status === "replied" ? "lime" : "muted"}>{q.status}</Pill>
            <Pill tone="violet">{q.topic}</Pill>
            <span className="text-muted">{new Date(q.created_at).toLocaleString("en-GB", { timeZone: "Asia/Kathmandu", dateStyle: "medium", timeStyle: "short" })}</span>
          </div>
          <p className="font-semibold text-text">{q.name}{q.organisation ? <span className="font-normal text-muted"> · {q.organisation}</span> : null}</p>
          <p className="flex flex-wrap gap-3">
            {q.phone && <a className="text-primary" href={`tel:${q.phone.replace(/[^\d+]/g, "")}`}>📞 {q.phone}</a>}
            {q.email && <a className="text-primary" href={`mailto:${q.email}?subject=${encodeURIComponent("Re: your message to Mancha")}`}>✉ {q.email}</a>}
          </p>
          {q.page && <p className="text-muted">About: {q.page}</p>}
          <p className="whitespace-pre-wrap text-text">{q.message}</p>
          <div className="flex flex-wrap items-center gap-2">
            <Btn onClick={() => save(q, { status: "replied" })}>Mark replied</Btn>
            <Btn onClick={() => save(q, { status: "closed" })}>Close</Btn>
            {q.status !== "new" && <Btn onClick={() => save(q, { status: "new" })}>Back to new</Btn>}
          </div>
          <input className={inputCls} placeholder="Private note" defaultValue={q.admin_note ?? ""} onBlur={(e) => save(q, { admin_note: e.target.value || null })} />
        </Card>
      ))}
    </div>
  );
}
