"use client";

import { useCallback, useEffect, useState } from "react";

import { sb } from "@/lib/supabaseBrowser";

import { Btn, Card, Pill } from "./ui";

type Sub = Record<string, string | boolean | null> & { id: string; kind: string; title: string; status: string };

export function Submissions({ log }: { log: (a: string, e: string, id?: string) => void }) {
  const [rows, setRows] = useState<Sub[]>([]);
  const [tab, setTab] = useState<"pending" | "approved" | "rejected">("pending");
  const [msg, setMsg] = useState("");
  const load = useCallback(async () => {
    const { data, error } = await sb()!.from("submissions").select("*").eq("status", tab).order("created_at", { ascending: false });
    if (error) setMsg(error.message);
    setRows((data as Sub[]) ?? []);
  }, [tab]);
  useEffect(() => {
    load();
  }, [load]);

  const findVenue = async (name: string | null, city: string | null) => {
    if (!name) return null;
    const c = sb()!;
    const { data } = await c.from("venues").select("id").ilike("name", name).limit(1);
    if (data?.length) return data[0].id as string;
    const ins = await c.from("venues").insert({ name, city: city || "Kathmandu", type: "theatre" }).select("id").single();
    return (ins.data?.id as string) ?? null;
  };

  const approve = async (s: Sub) => {
    const c = sb()!;
    const isBook = s.kind === "book";
    const venue_id = isBook ? null : await findVenue(s.venue as string, s.city as string);
    let res;
    if (isBook) {
      res = await c
        .from("books")
        .insert({ title: s.title, author: s.author, publisher: s.publisher, isbn: s.isbn, language: (s.book_language as string) || "ne", genres: s.genre ? [s.genre] : [], description: s.details, cover_url: s.poster_url, price_npr: s.price_npr, is_published: false, stock: 0 })
        .select("id")
        .single();
    } else if (s.kind === "play") {
      res = await c
        .from("plays")
        .insert({ title: s.title, theatre_group: s.organizer, synopsis: s.details, venue_id, start_date: s.start_date, end_date: s.end_date, show_times: s.show_times, poster_url: s.poster_url, booking_url: s.booking_url, is_published: false, managed_by: "admin" })
        .select("id")
        .single();
    } else {
      res = await c
        .from("events")
        .insert({ title: s.title, organizer: s.organizer, description: s.details, venue_id, starts_at: `${s.start_date ?? new Date().toISOString().slice(0, 10)}T00:00:00+05:45`, ends_at: s.end_date ? `${s.end_date}T23:59:00+05:45` : null, poster_url: s.poster_url, booking_url: s.booking_url, is_published: false, managed_by: "admin", category: s.kind === "course" ? "workshop" : "other" })
        .select("id")
        .single();
    }
    if (res.error) return setMsg(res.error.message);
    await c.from("submissions").update({ status: "approved", item_id: res.data.id, admin_note: `Draft ${isBook ? "book" : s.kind === "play" ? "play" : "event"} ${res.data.id}` }).eq("id", s.id);
    log("approve", "submissions", s.id);
    setMsg(`Approved ✓ Draft created in ${isBook ? "Books" : s.kind === "play" ? "Plays" : "Events"} — open it, check details, switch Published on, then Publish.`);
    load();
  };
  const reject = async (s: Sub) => {
    const note = prompt("Reason (optional)") ?? "";
    await sb()!.from("submissions").update({ status: "rejected", admin_note: note }).eq("id", s.id);
    log("reject", "submissions", s.id);
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-1">
        {(["pending", "approved", "rejected"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${tab === t ? "bg-primary text-bg" : "bg-white/5 text-muted"}`}>
            {t}
          </button>
        ))}
      </div>
      {msg && <p className="rounded-xl bg-white/5 px-3 py-2 text-sm">{msg}</p>}
      {rows.map((s) => (
        <Card key={s.id} className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone="violet">{s.kind}</Pill>
            {s.wants_featured && <Pill tone="pink">★ wants Featured (paid)</Pill>}
            <span className="ml-auto text-xs text-muted">{new Date(String(s.created_at)).toLocaleString("en-GB", { timeZone: "Asia/Kathmandu" })}</span>
          </div>
          <h3 className="text-lg font-bold">{s.title}</h3>
          <p className="text-sm text-muted">
            {[s.author, s.publisher, s.organizer, s.venue, s.city, s.price_npr ? `Rs ${s.price_npr}` : null].filter(Boolean).join(" · ")}
            {s.start_date ? ` · ${s.start_date}${s.end_date ? ` → ${s.end_date}` : ""}` : ""}
            {s.show_times ? ` · ${s.show_times}` : ""}
            {s.price_text ? ` · ${s.price_text}` : ""}
          </p>
          {s.details && <p className="whitespace-pre-line text-sm">{s.details}</p>}
          <p className="text-xs text-muted">
            Contact: {[s.contact_name, s.contact_phone, s.contact_email].filter(Boolean).join(" · ") || "—"}
            {s.booking_url ? ` · ${s.booking_url}` : ""}
          </p>
          {s.admin_note && <p className="text-xs text-primary">{s.admin_note}</p>}
          {tab === "pending" && (
            <div className="flex gap-2 pt-1">
              <Btn tone="primary" onClick={() => approve(s)}>Approve → draft</Btn>
              <Btn tone="danger" onClick={() => reject(s)}>Reject</Btn>
              {s.contact_phone && (
                <a href={`tel:${s.contact_phone}`} className="rounded-xl bg-white/5 px-4 py-2 text-sm font-semibold ring-1 ring-white/10">Call</a>
              )}
            </div>
          )}
        </Card>
      ))}
      {!rows.length && <p className="text-sm text-muted">No {tab} submissions.</p>}
    </div>
  );
}
