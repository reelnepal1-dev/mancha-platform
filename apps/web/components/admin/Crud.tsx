"use client";

/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

import { sb } from "@/lib/supabaseBrowser";

import { Btn, Card, Field, fromLocalNPT, inputCls, Pill, toLocalNPT } from "./ui";

type Row = Record<string, unknown> & { id: string };
export type FieldDef = {
  key: string;
  label: string;
  type: "text" | "textarea" | "number" | "date" | "datetime" | "bool" | "select" | "tags" | "image" | "venue" | "people" | "url";
  options?: { value: string; label: string }[];
  hint?: string;
  wide?: boolean;
  required?: boolean;
};

type Props = {
  table: string;
  title: string;
  select?: string;
  order: { col: string; asc?: boolean };
  fields: FieldDef[];
  summary: (r: Row) => ReactNode;
  defaults?: Record<string, unknown>;
  searchKeys?: string[];
  markManaged?: boolean; // set managed_by=admin so the sync never overwrites it
  extra?: (r: Row) => ReactNode;
  filters?: { label: string; test: (r: Row) => boolean }[];
  canCreate?: boolean;
  log: (action: string, entity: string, id?: string) => void;
};

// Shrinks every image before upload (max 1200px, WebP ~80%) so posters stay ~100–200 KB and storage lasts.
async function shrink(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
    const cv = document.createElement("canvas");
    cv.width = Math.round(bmp.width * scale);
    cv.height = Math.round(bmp.height * scale);
    cv.getContext("2d")!.drawImage(bmp, 0, 0, cv.width, cv.height);
    const out = await new Promise<Blob | null>((r) => cv.toBlob(r, "image/webp", 0.8));
    return out && out.size < file.size ? out : file;
  } catch {
    return file;
  }
}

export async function uploadImage(file: File): Promise<string> {
  const c = sb()!;
  const { data: u } = await c.auth.getUser();
  const blob = await shrink(file);
  const ext = blob.type === "image/webp" ? "webp" : (file.name.split(".").pop() || "jpg").toLowerCase();
  const base = file.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9]+/g, "-").toLowerCase().slice(0, 40);
  const path = `${u.user!.id}/catalog/${Date.now()}-${base}.${ext}`;
  const { error } = await c.storage.from("media").upload(path, blob, { upsert: false, contentType: blob.type || file.type });
  if (error) throw error;
  return c.storage.from("media").getPublicUrl(path).data.publicUrl;
}

function useVenues() {
  const [venues, setVenues] = useState<{ id: string; name: string; city: string }[]>([]);
  useEffect(() => {
    sb()
      ?.from("venues")
      .select("id,name,city")
      .order("city")
      .order("name")
      .then(({ data }) => setVenues((data as never) ?? []));
  }, []);
  return venues;
}

function toForm(fields: FieldDef[], r: Record<string, unknown>) {
  const f: Record<string, unknown> = {};
  for (const d of fields) {
    const v = r[d.key];
    if (d.type === "tags") f[d.key] = Array.isArray(v) ? (v as string[]).join(", ") : "";
    else if (d.type === "people") f[d.key] = Array.isArray(v) ? (v as { name: string; role?: string }[]).map((p) => (p.role ? `${p.name} — ${p.role}` : p.name)).join("\n") : "";
    else if (d.type === "datetime") f[d.key] = toLocalNPT(v as string);
    else if (d.type === "bool") f[d.key] = !!v;
    else f[d.key] = v ?? "";
  }
  return f;
}

function fromForm(fields: FieldDef[], f: Record<string, unknown>) {
  const r: Record<string, unknown> = {};
  for (const d of fields) {
    const v = f[d.key];
    if (d.type === "tags") r[d.key] = String(v ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    else if (d.type === "people")
      r[d.key] = String(v ?? "")
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
        .map((l) => {
          const [name, ...role] = l.split(/\s+[—–-]\s+/);
          return role.length ? { name: name.trim(), role: role.join(" - ").trim() } : { name: name.trim() };
        });
    else if (d.type === "datetime") r[d.key] = fromLocalNPT(String(v ?? ""));
    else if (d.type === "number") r[d.key] = v === "" || v == null ? null : Number(v);
    else if (d.type === "bool") r[d.key] = !!v;
    else r[d.key] = v === "" ? null : v;
  }
  return r;
}

export function Crud({ table, title, select = "*", order, fields, summary, defaults = {}, searchKeys = ["title"], markManaged, extra, filters, canCreate = true, log }: Props) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState(0);
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const venues = useVenues();

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await sb()!.from(table).select(select).order(order.col, { ascending: !!order.asc, nullsFirst: false }).limit(500);
    if (error) setMsg(error.message);
    setRows((data as unknown as Row[]) ?? []);
    setLoading(false);
  }, [table, select, order.col, order.asc]);
  useEffect(() => {
    load();
  }, [load]);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    const f = filters?.[filter];
    return rows.filter((r) => (!f || f.test(r)) && (!t || searchKeys.some((k) => String(r[k] ?? "").toLowerCase().includes(t))));
  }, [rows, q, filter, filters, searchKeys]);

  const open = (r: Row | "new") => {
    setEditing(r);
    setMsg(null);
    setForm(toForm(fields, r === "new" ? defaults : r));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const save = async () => {
    for (const d of fields) if (d.required && !String(form[d.key] ?? "").trim()) return setMsg(`${d.label} is required`);
    setBusy(true);
    setMsg(null);
    const row = fromForm(fields, form);
    if (markManaged) row.managed_by = "admin";
    const c = sb()!;
    const res =
      editing === "new" ? await c.from(table).insert(row).select("id").single() : await c.from(table).update(row).eq("id", (editing as Row).id).select("id").single();
    setBusy(false);
    if (res.error) return setMsg(res.error.message);
    log(editing === "new" ? "create" : "update", table, res.data?.id);
    await load();
    if (editing === "new") {
      const fresh = { ...row, id: res.data!.id } as Row;
      setEditing(fresh);
      setMsg("Created ✓ — remember to Publish");
    } else setMsg("Saved ✓ — remember to Publish");
  };

  const remove = async () => {
    if (editing === "new" || !editing) return;
    if (!confirm("Delete this permanently?")) return;
    const { error } = await sb()!.from(table).delete().eq("id", editing.id);
    if (error) return setMsg(error.message);
    log("delete", table, editing.id);
    setEditing(null);
    load();
  };

  const set = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  const input = (d: FieldDef) => {
    const v = form[d.key];
    switch (d.type) {
      case "textarea":
      case "people":
        return <textarea rows={d.type === "people" ? 4 : 5} className={inputCls} value={String(v ?? "")} onChange={(e) => set(d.key, e.target.value)} placeholder={d.type === "people" ? "Name — Role (one per line)" : ""} />;
      case "bool":
        return (
          <button type="button" onClick={() => set(d.key, !v)} className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm ring-1 ${v ? "bg-primary/15 text-primary ring-primary/40" : "bg-white/5 text-muted ring-white/10"}`}>
            {v ? "Yes" : "No"} <span className={`h-5 w-9 rounded-full p-0.5 transition ${v ? "bg-primary" : "bg-white/15"}`}><span className={`block h-4 w-4 rounded-full bg-white transition ${v ? "translate-x-4" : ""}`} /></span>
          </button>
        );
      case "select":
        return (
          <select className={inputCls} value={String(v ?? "")} onChange={(e) => set(d.key, e.target.value)}>
            {d.options!.map((o) => (
              <option key={o.value} value={o.value} className="bg-card">
                {o.label}
              </option>
            ))}
          </select>
        );
      case "venue":
        return (
          <select className={inputCls} value={String(v ?? "")} onChange={(e) => set(d.key, e.target.value)}>
            <option value="" className="bg-card">— Choose venue —</option>
            {venues.map((x) => (
              <option key={x.id} value={x.id} className="bg-card">
                {x.city} · {x.name}
              </option>
            ))}
          </select>
        );
      case "image":
        return (
          <div className="flex items-start gap-3">
            {v ? <img src={String(v)} alt="" className="h-20 w-14 rounded-lg object-cover ring-1 ring-white/10" /> : <div className="flex h-20 w-14 items-center justify-center rounded-lg bg-white/5 text-xl">🖼️</div>}
            <div className="flex-1 space-y-2">
              <input className={inputCls} value={String(v ?? "")} onChange={(e) => set(d.key, e.target.value)} placeholder="https://… or upload" />
              <label className="inline-block cursor-pointer rounded-xl bg-white/5 px-3 py-1.5 text-xs font-semibold ring-1 ring-white/10 hover:bg-white/10">
                ⬆ Upload image
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setMsg("Uploading…");
                    try {
                      set(d.key, await uploadImage(file));
                      setMsg("Image uploaded ✓");
                    } catch (err) {
                      setMsg(`Upload failed: ${(err as Error).message}`);
                    }
                  }}
                />
              </label>
            </div>
          </div>
        );
      default:
        if (d.key === "featured_until") {
          const addDays = (n: number) => {
            const todayNPT = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(new Date());
            const cur = String(v ?? "");
            const base = cur && cur > todayNPT ? cur : todayNPT;
            const dt = new Date(`${base}T00:00:00Z`);
            dt.setUTCDate(dt.getUTCDate() + n);
            set("is_featured", true);
            set(d.key, dt.toISOString().slice(0, 10));
          };
          return (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                {[7, 15, 30].map((n) => (
                  <button key={n} type="button" onClick={() => addDays(n)} className="rounded-full bg-brand/20 px-3 py-1.5 text-xs font-bold text-text ring-1 ring-ticket/40 hover:bg-brand/30">
                    ★ +{n} days
                  </button>
                ))}
                {v ? (
                  <button type="button" onClick={() => { set(d.key, ""); set("is_featured", false); }} className="rounded-full bg-white/5 px-3 py-1.5 text-xs text-muted ring-1 ring-white/10">
                    Stop featuring
                  </button>
                ) : null}
              </div>
              <input className={inputCls} type="date" value={String(v ?? "")} onChange={(e) => set(d.key, e.target.value)} />
              <p className="text-xs text-muted">Packages add days from today, or from the current end date when renewing. It switches off by itself after this date.</p>
            </div>
          );
        }
        return (
          <input
            className={inputCls}
            type={d.type === "number" ? "number" : d.type === "date" ? "date" : d.type === "datetime" ? "datetime-local" : d.type === "url" ? "url" : "text"}
            value={String(v ?? "")}
            onChange={(e) => set(d.key, e.target.value)}
            placeholder={d.type === "tags" ? "comma, separated" : ""}
          />
        );
    }
  };

  if (editing) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <button onClick={() => setEditing(null)} className="text-sm text-muted hover:text-text">← {title}</button>
          <div className="flex gap-2">
            {editing !== "new" && <Btn tone="danger" onClick={remove}>Delete</Btn>}
            <Btn tone="primary" onClick={save} disabled={busy}>{busy ? "Saving…" : "Save"}</Btn>
          </div>
        </div>
        {msg && <p className="rounded-xl bg-white/5 px-3 py-2 text-sm text-text">{msg}</p>}
        <Card>
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((d) => (
              <Field key={d.key} label={d.label + (d.required ? " *" : "")} hint={d.hint} wide={d.wide || d.type === "textarea" || d.type === "people" || d.type === "image"}>
                {input(d)}
              </Field>
            ))}
          </div>
        </Card>
        {editing !== "new" && extra?.(editing)}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <input className={`${inputCls} max-w-xs`} placeholder={`Search ${title.toLowerCase()}…`} value={q} onChange={(e) => setQ(e.target.value)} />
        {filters && (
          <div className="flex gap-1">
            {filters.map((f, i) => (
              <button key={f.label} onClick={() => setFilter(i)} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${filter === i ? "bg-primary text-bg" : "bg-white/5 text-muted"}`}>
                {f.label}
              </button>
            ))}
          </div>
        )}
        <span className="text-xs text-muted">{shown.length} shown</span>
        {canCreate && <Btn tone="brand" className="ml-auto" onClick={() => open("new")}>+ New</Btn>}
      </div>
      {msg && <p className="rounded-xl bg-ticket/10 px-3 py-2 text-sm text-ticket">{msg}</p>}
      {loading ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : (
        <ul className="divide-y divide-white/5 overflow-hidden rounded-2xl ring-1 ring-white/10">
          {shown.map((r) => (
            <li key={r.id}>
              <button onClick={() => open(r)} className="flex w-full items-center gap-3 bg-white/[0.02] px-4 py-3 text-left transition hover:bg-white/[0.06]">
                {summary(r)}
              </button>
            </li>
          ))}
          {!shown.length && <li className="px-4 py-6 text-center text-sm text-muted">Nothing here yet.</li>}
        </ul>
      )}
    </div>
  );
}

export { Pill };
