"use client";

import { useEffect, useState } from "react";

import { getAllPartners, qrTarget } from "@/lib/partners";
import { sb } from "@/lib/supabaseBrowser";

import { Card, Pill } from "./ui";

type Stat = { slug: string; visits_7d: number; visits_30d: number; visits_total: number; unique_devices_30d: number };

/** QR scan / ?ref= visit stats (migration 008) plus print links for every partner in data/partners.json. */
export function PartnersAdmin() {
  const [stats, setStats] = useState<Stat[] | null>(null);
  const [err, setErr] = useState("");
  const partners = getAllPartners();

  useEffect(() => {
    sb()!
      .rpc("partner_visit_stats")
      .then(({ data, error }) => {
        if (error) {
          const missing = error.code === "PGRST202" || error.code === "42883" || /partner_visit_stats|schema cache|does not exist/i.test(error.message);
          setErr(missing ? "Run migration 008 (supabase/migrations/008_partners.sql) in Supabase → SQL Editor to start tracking QR scans." : error.message);
          setStats([]);
          return;
        }
        setStats(((data as Stat[] | null) ?? []).map((r) => ({ ...r, visits_7d: Number(r.visits_7d), visits_30d: Number(r.visits_30d), visits_total: Number(r.visits_total), unique_devices_30d: Number(r.unique_devices_30d) })));
      });
  }, []);

  const bySlug = new Map((stats ?? []).map((s) => [s.slug, s]));
  const unknown = (stats ?? []).filter((s) => !partners.some((p) => p.slug === s.slug));
  const num = (n: number | undefined) => (stats === null ? "…" : String(n ?? 0));

  return (
    <div className="space-y-4">
      {err && (
        <Card className="text-sm">
          <p className="font-semibold text-ticket">Visit stats unavailable</p>
          <p className="mt-1 text-muted">{err}</p>
        </Card>
      )}

      <Card className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg font-bold">Partners</h3>
          <span className="text-xs text-muted">Edit apps/web/data/partners.json, then Publish</span>
        </div>
        {!partners.length && <p className="text-sm text-muted">No partners yet. Add one to data/partners.json (see its _doc example) and publish; its QR stand page appears here.</p>}
        <div className="space-y-2">
          {partners.map((p) => {
            const s = bySlug.get(p.slug);
            return (
              <div key={p.slug} className="flex flex-wrap items-center gap-3 rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{p.name}</span>
                  <span className="block truncate text-xs text-muted">{p.slug} · {p.type.replace("_", " ")}{p.area ? ` · ${p.area}` : ""}</span>
                </span>
                {p.active ? <Pill tone="lime">Live</Pill> : <Pill>Hidden</Pill>}
                <span className="text-xs text-muted">7d <b className="text-text">{num(s?.visits_7d)}</b> · 30d <b className="text-text">{num(s?.visits_30d)}</b> · all <b className="text-text">{num(s?.visits_total)}</b> · phones 30d <b className="text-text">{num(s?.unique_devices_30d)}</b></span>
                <a href={`/partners/${p.slug}/qr/`} target="_blank" rel="noopener" className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-bg">QR stand ↗</a>
                <span className="w-full truncate text-[11px] text-muted/70">{qrTarget(p.slug)}</span>
              </div>
            );
          })}
        </div>
      </Card>

      {unknown.length > 0 && (
        <Card className="space-y-2">
          <h3 className="text-lg font-bold">Other ?ref= codes</h3>
          <p className="text-xs text-muted">Visits with a ref that isn&apos;t in partners.json.</p>
          {unknown.map((s) => (
            <p key={s.slug} className="text-xs text-muted">
              <span className="text-text">{s.slug}</span> · 7d {s.visits_7d} · 30d {s.visits_30d} · all {s.visits_total} · phones 30d {s.unique_devices_30d}
            </p>
          ))}
        </Card>
      )}
    </div>
  );
}
