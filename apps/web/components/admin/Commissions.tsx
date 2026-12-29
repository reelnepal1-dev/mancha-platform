"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { sb } from "@/lib/supabaseBrowser";

import { Btn, Card, Field, Pill, inputCls } from "./ui";

/**
 * Commissions ledger (migration 010). The database computes amount due and balance,
 * keeps a copy of every edit in commission_history, and rejects impossible numbers.
 */

type Row = {
  id: string;
  partner: string;
  partner_site: string | null;
  period: string;
  kind: string;
  clicks_snapshot: number | null;
  sales_count: number;
  sales_value_npr: string | number;
  rate_percent: string | number;
  flat_fee_npr: string | number;
  amount_due_npr: string | number;
  amount_paid_npr: string | number;
  balance_npr: string | number;
  disputed: boolean;
  paid_on: string | null;
  payment_ref: string | null;
  report_path: string | null;
  notes: string | null;
  updated_at: string;
  updated_by: string | null;
};

type Form = {
  partner: string;
  partner_site: string;
  kind: string;
  sales_count: string;
  sales_value_npr: string;
  rate_percent: string;
  flat_fee_npr: string;
  amount_paid_npr: string;
  paid_on: string;
  payment_ref: string;
  disputed: boolean;
  notes: string;
  report_path: string;
};

const KINDS: { id: string; label: string }[] = [
  { id: "tickets", label: "Ticket commission" },
  { id: "books", label: "Book commission" },
  { id: "featured", label: "Featured listing fee" },
  { id: "ads", label: "Ad / sponsor" },
  { id: "other", label: "Other" },
];

const EMPTY: Form = {
  partner: "", partner_site: "", kind: "tickets", sales_count: "0", sales_value_npr: "0", rate_percent: "0",
  flat_fee_npr: "0", amount_paid_npr: "0", paid_on: "", payment_ref: "", disputed: false, notes: "", report_path: "",
};

const rs = (v: string | number | null | undefined) =>
  `Rs ${new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(v ?? 0))}`;

const thisMonthNPT = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(new Date()).slice(0, 7);
const monthBounds = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  const next = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
  return { start: `${ym}-01T00:00:00+05:45`, end: `${next}-01T00:00:00+05:45`, period: `${ym}-01` };
};
const monthLabel = (ym: string) =>
  new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${ym}-01T00:00:00Z`));
const shiftMonth = (ym: string, n: number) => {
  const d = new Date(`${ym}-01T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 7);
};
const cleanHost = (s: string) => s.trim().toLowerCase().replace(/^[a-z]+:\/\//, "").replace(/^www\./, "").split(/[/?#:]/)[0];

/** Validates the form the same way the database does, so mistakes are caught before saving. */
function check(f: Form): { ok: true; row: Record<string, unknown> } | { ok: false; msg: string } {
  const num = (v: string, name: string, max?: number) => {
    const t = v.trim().replace(/,/g, "");
    if (t === "") return { v: 0 };
    if (!/^\d+(\.\d{1,2})?$/.test(t)) return { e: `${name}: use a plain number like 1500 or 1500.50` };
    const n = Number(t);
    if (max != null && n > max) return { e: `${name} can't be more than ${max}` };
    return { v: n };
  };
  if (f.partner.trim().length < 2) return { ok: false, msg: "Partner name is required." };
  const count = f.sales_count.trim() === "" ? 0 : Number(f.sales_count);
  if (!Number.isInteger(count) || count < 0) return { ok: false, msg: "Sales count must be a whole number (0 or more)." };
  const sv = num(f.sales_value_npr, "Sales value");
  const rp = num(f.rate_percent, "Rate %", 100);
  const ff = num(f.flat_fee_npr, "Flat fee");
  const pd = num(f.amount_paid_npr, "Amount received");
  for (const r of [sv, rp, ff, pd]) if ("e" in r) return { ok: false, msg: r.e as string };
  if ((pd as { v: number }).v > 0 && !f.paid_on) return { ok: false, msg: "Add the date you received the payment." };
  return {
    ok: true,
    row: {
      partner: f.partner.trim(),
      partner_site: f.partner_site ? cleanHost(f.partner_site) : null,
      kind: f.kind,
      sales_count: count,
      sales_value_npr: (sv as { v: number }).v,
      rate_percent: (rp as { v: number }).v,
      flat_fee_npr: (ff as { v: number }).v,
      amount_paid_npr: (pd as { v: number }).v,
      paid_on: f.paid_on || null,
      payment_ref: f.payment_ref.trim() || null,
      disputed: f.disputed,
      notes: f.notes.trim() || null,
      report_path: f.report_path || null,
    },
  };
}

export function Commissions({ log }: { log: (a: string, e: string, id?: string) => void }) {
  const [ym, setYm] = useState(thisMonthNPT());
  const [rows, setRows] = useState<Row[] | null>(null);
  const [clicks, setClicks] = useState<Record<string, number>>({});
  const [partners, setPartners] = useState<string[]>([]);
  const [err, setErr] = useState("");
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [history, setHistory] = useState<{ id: string; items: { action: string; changed_by: string | null; changed_at: string; old_row: Row }[] } | null>(null);
  const c = sb()!;

  const load = useCallback(async () => {
    const { start, end, period } = monthBounds(ym);
    const [r, k, p] = await Promise.all([
      c.from("commissions").select("*").eq("period", period).order("partner"),
      c.from("outbound_clicks").select("partner").gte("created_at", start).lt("created_at", end).limit(50000),
      c.from("commissions").select("partner").order("partner").limit(1000),
    ]);
    if (r.error) {
      setErr(r.error.message.includes("commissions") ? "Run the SQL file (migration 010) to turn on the commissions ledger." : r.error.message);
      setRows([]);
      return;
    }
    setErr("");
    setRows((r.data as Row[]) ?? []);
    const counts: Record<string, number> = {};
    for (const x of (k.data as { partner: string | null }[]) ?? []) if (x.partner) counts[x.partner] = (counts[x.partner] ?? 0) + 1;
    setClicks(counts);
    setPartners([...new Set(((p.data as { partner: string }[]) ?? []).map((x) => x.partner))]);
  }, [c, ym]);

  useEffect(() => {
    load();
  }, [load]);

  const totals = useMemo(() => {
    const t = { due: 0, paid: 0, balance: 0 };
    for (const r of rows ?? []) {
      t.due += Number(r.amount_due_npr);
      t.paid += Number(r.amount_paid_npr);
      t.balance += Number(r.balance_npr);
    }
    return t;
  }, [rows]);

  const open = (r: Row | "new") => {
    setErr("");
    setEditing(r);
    setForm(
      r === "new"
        ? EMPTY
        : {
            partner: r.partner, partner_site: r.partner_site ?? "", kind: r.kind, sales_count: String(r.sales_count),
            sales_value_npr: String(Number(r.sales_value_npr)), rate_percent: String(Number(r.rate_percent)),
            flat_fee_npr: String(Number(r.flat_fee_npr)), amount_paid_npr: String(Number(r.amount_paid_npr)),
            paid_on: r.paid_on ?? "", payment_ref: r.payment_ref ?? "", disputed: r.disputed, notes: r.notes ?? "", report_path: r.report_path ?? "",
          },
    );
  };

  const save = async () => {
    const v = check(form);
    if (!v.ok) return setErr(v.msg);
    setSaving(true);
    setErr("");
    const site = v.row.partner_site as string | null;
    const row = { ...v.row, period: monthBounds(ym).period, clicks_snapshot: site ? (clicks[site] ?? 0) : null };
    const res =
      editing === "new"
        ? await c.from("commissions").insert(row).select("id").single()
        : await c.from("commissions").update(row).eq("id", (editing as Row).id).select("id").single();
    setSaving(false);
    if (res.error) {
      return setErr(
        res.error.message.includes("commissions_partner_period_kind_key") || res.error.code === "23505"
          ? "This partner already has a row of this type for this month. Edit that row instead."
          : res.error.message,
      );
    }
    log(editing === "new" ? "create" : "update", "commissions", res.data?.id);
    setEditing(null);
    load();
  };

  const remove = async (r: Row) => {
    if (!window.confirm(`Delete ${r.partner} (${monthLabel(ym)})? A copy stays in its history.`)) return;
    const { error } = await c.from("commissions").delete().eq("id", r.id);
    if (error) return setErr(error.message);
    log("delete", "commissions", r.id);
    load();
  };

  const upload = async (file: File) => {
    setErr("");
    const safe = file.name.replace(/[^a-zA-Z0-9.]+/g, "-").toLowerCase().slice(-60);
    const path = `${monthBounds(ym).period}/${Date.now()}-${safe}`;
    const { error } = await c.storage.from("reports").upload(path, file, { upsert: false, contentType: file.type });
    if (error) return setErr(error.message);
    setForm((f) => ({ ...f, report_path: path }));
  };

  const viewReport = async (path: string) => {
    const { data, error } = await c.storage.from("reports").createSignedUrl(path, 300);
    if (error || !data) return setErr(error?.message ?? "Could not open the report.");
    window.open(data.signedUrl, "_blank", "noopener");
  };

  const showHistory = async (r: Row) => {
    const { data, error } = await c.from("commission_history").select("action,changed_by,changed_at,old_row").eq("commission_id", r.id).order("changed_at", { ascending: false });
    if (error) return setErr(error.message);
    setHistory({ id: r.id, items: (data as never) ?? [] });
  };

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  if (editing) {
    const v = check(form);
    const preview = v.ok
      ? Math.round(((v.row.sales_value_npr as number) * (v.row.rate_percent as number)) / 100 * 100 + (v.row.flat_fee_npr as number) * 100) / 100
      : null;
    const site = form.partner_site ? cleanHost(form.partner_site) : "";
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="font-display text-xl font-bold">{editing === "new" ? "New entry" : "Edit entry"} · {monthLabel(ym)}</p>
          <Btn onClick={() => setEditing(null)}>Cancel</Btn>
        </div>
        <Card className="grid gap-4 sm:grid-cols-2">
          <Field label="Partner *" hint="Theatre, publisher or sponsor name">
            <input className={inputCls} list="partner-list" value={form.partner} onChange={(e) => set("partner", e.target.value)} />
            <datalist id="partner-list">{partners.map((p) => <option key={p} value={p} />)}</datalist>
          </Field>
          <Field label="Type">
            <select className={inputCls} value={form.kind} onChange={(e) => set("kind", e.target.value)}>
              {KINDS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
            </select>
          </Field>
          <Field label="Partner website" hint={site ? `Mancha sent ${clicks[site] ?? 0} Book clicks to ${site} in ${monthLabel(ym)}` : "e.g. thuprai.com, so your clicks are counted"}>
            <input className={inputCls} list="site-list" value={form.partner_site} onChange={(e) => set("partner_site", e.target.value)} />
            <datalist id="site-list">{Object.keys(clicks).map((p) => <option key={p} value={p} />)}</datalist>
          </Field>
          <Field label="Sales with Mancha code" hint="Number of tickets or books, from their report">
            <input className={inputCls} inputMode="numeric" value={form.sales_count} onChange={(e) => set("sales_count", e.target.value)} />
          </Field>
          <Field label="Sales value (Rs)" hint="Total money those sales made, from their report">
            <input className={inputCls} inputMode="decimal" value={form.sales_value_npr} onChange={(e) => set("sales_value_npr", e.target.value)} />
          </Field>
          <Field label="Commission rate (%)" hint="As agreed in writing, e.g. 7.5">
            <input className={inputCls} inputMode="decimal" value={form.rate_percent} onChange={(e) => set("rate_percent", e.target.value)} />
          </Field>
          <Field label="Flat fee (Rs)" hint="For Featured, ads or sponsor deals. 0 if none">
            <input className={inputCls} inputMode="decimal" value={form.flat_fee_npr} onChange={(e) => set("flat_fee_npr", e.target.value)} />
          </Field>
          <Field label="Amount received (Rs)">
            <input className={inputCls} inputMode="decimal" value={form.amount_paid_npr} onChange={(e) => set("amount_paid_npr", e.target.value)} />
          </Field>
          <Field label="Received on">
            <input className={inputCls} type="date" value={form.paid_on} onChange={(e) => set("paid_on", e.target.value)} />
          </Field>
          <Field label="Payment reference" hint="eSewa / Khalti / bank transaction ID">
            <input className={inputCls} value={form.payment_ref} onChange={(e) => set("payment_ref", e.target.value)} />
          </Field>
          <Field label="Their sales report (private)" hint="Screenshot or PDF. Only admins can open it" wide>
            <div className="flex flex-wrap items-center gap-2">
              <input type="file" accept="image/*,application/pdf" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} className="text-sm" />
              {form.report_path && <Btn onClick={() => viewReport(form.report_path)}>View attached report</Btn>}
            </div>
          </Field>
          <Field label="Notes" wide>
            <textarea className={inputCls} rows={3} value={form.notes} onChange={(e) => set("notes", e.target.value)} />
          </Field>
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input type="checkbox" checked={form.disputed} onChange={(e) => set("disputed", e.target.checked)} /> Disputed (numbers not agreed yet)
          </label>
        </Card>
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm">
            <span className="text-muted">They owe (check): </span>
            <b className="text-lg">{preview == null ? "—" : rs(preview)}</b>
            <span className="block text-xs text-muted">Sales value × rate % + flat fee. The database recalculates it when you save.</span>
          </div>
          <Btn tone="brand" onClick={save} disabled={saving}>{saving ? "Saving…" : "Save"}</Btn>
        </Card>
        {err && <p className="text-sm text-ticket">{err}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Btn onClick={() => setYm(shiftMonth(ym, -1))}>‹</Btn>
          <span className="min-w-36 text-center font-semibold">{monthLabel(ym)}</span>
          <Btn onClick={() => setYm(shiftMonth(ym, 1))}>›</Btn>
        </div>
        <Btn tone="brand" onClick={() => open("new")}>+ Add entry</Btn>
      </div>
      {err && <Card className="text-sm text-ticket">{err}</Card>}
      <div className="grid grid-cols-3 gap-3">
        <Card><span className="block text-xs text-muted">Owed this month</span><b className="text-lg">{rs(totals.due)}</b></Card>
        <Card><span className="block text-xs text-muted">Received</span><b className="text-lg text-primary">{rs(totals.paid)}</b></Card>
        <Card><span className="block text-xs text-muted">Still to collect</span><b className={`text-lg ${totals.balance > 0 ? "text-sunset" : ""}`}>{rs(totals.balance)}</b></Card>
      </div>
      {rows === null && <p className="text-sm text-muted">Loading…</p>}
      {rows?.length === 0 && !err && <p className="text-sm text-muted">No entries for {monthLabel(ym)} yet.</p>}
      {rows?.map((r) => {
        const bal = Number(r.balance_npr);
        const status = r.disputed ? <Pill tone="pink">Disputed</Pill> : bal <= 0 && Number(r.amount_due_npr) > 0 ? <Pill tone="lime">Paid</Pill> : Number(r.amount_paid_npr) > 0 ? <Pill tone="violet">Part paid</Pill> : <Pill>Unpaid</Pill>;
        const live = r.partner_site ? (clicks[r.partner_site] ?? 0) : null;
        return (
          <Card key={r.id} className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-semibold">{r.partner} <span className="text-xs text-muted">· {KINDS.find((k) => k.id === r.kind)?.label}</span></p>
                <p className="text-xs text-muted">
                  {r.sales_count} sales · {rs(r.sales_value_npr)} × {Number(r.rate_percent)}%{Number(r.flat_fee_npr) > 0 ? ` + ${rs(r.flat_fee_npr)}` : ""}
                  {live != null && ` · ${live} clicks sent`}
                </p>
              </div>
              {status}
            </div>
            <div className="grid grid-cols-3 gap-2 text-sm">
              <div><span className="block text-xs text-muted">Owed</span>{rs(r.amount_due_npr)}</div>
              <div><span className="block text-xs text-muted">Received</span>{rs(r.amount_paid_npr)}{r.paid_on && <span className="block text-[11px] text-muted">{r.paid_on}{r.payment_ref ? ` · ${r.payment_ref}` : ""}</span>}</div>
              <div><span className="block text-xs text-muted">Balance</span><b className={bal > 0 ? "text-sunset" : ""}>{rs(r.balance_npr)}</b></div>
            </div>
            {r.notes && <p className="text-xs text-muted">{r.notes}</p>}
            <div className="flex flex-wrap gap-2">
              <Btn onClick={() => open(r)}>Edit</Btn>
              {r.report_path && <Btn onClick={() => viewReport(r.report_path!)}>Report</Btn>}
              <Btn onClick={() => showHistory(r)}>History</Btn>
              <Btn tone="danger" onClick={() => remove(r)}>Delete</Btn>
            </div>
            {history?.id === r.id && (
              <div className="space-y-1 rounded-xl bg-white/5 p-3 text-xs">
                {history.items.length === 0 ? <p className="text-muted">No changes since it was created.</p> : history.items.map((h, i) => (
                  <p key={i}>
                    {new Date(h.changed_at).toLocaleString("en-GB", { timeZone: "Asia/Kathmandu" })} · {h.action} by {h.changed_by ?? "unknown"} · before: {rs(h.old_row.amount_due_npr)} owed, {rs(h.old_row.amount_paid_npr)} received
                  </p>
                ))}
              </div>
            )}
          </Card>
        );
      })}
      <p className="text-xs text-muted">Last edited by and every earlier version are kept automatically. Amounts are calculated by the database, so they can't be mistyped.</p>
    </div>
  );
}
