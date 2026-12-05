"use client";

import { useEffect, useState } from "react";

import { sb } from "@/lib/supabaseBrowser";

import { Btn, Card, inputCls } from "./ui";

type Tier = { id?: string; tier_name: string; price_npr: number | string; description?: string | null; sort_order?: number };

export function TiersEditor({ playId }: { playId: string }) {
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [msg, setMsg] = useState("");
  const load = () =>
    sb()
      ?.from("play_ticket_tiers")
      .select("id,tier_name,price_npr,description,sort_order")
      .eq("play_id", playId)
      .order("sort_order")
      .then(({ data }) => setTiers((data as Tier[]) ?? []));
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playId]);

  const save = async () => {
    const c = sb()!;
    const rows = tiers.filter((t) => t.tier_name.trim()).map((t, i) => ({ ...t, play_id: playId, price_npr: Number(t.price_npr) || 0, sort_order: i }));
    const keep = rows.filter((r) => r.id).map((r) => r.id as string);
    const del = c.from("play_ticket_tiers").delete().eq("play_id", playId);
    const { error: e1 } = keep.length ? await del.not("id", "in", `(${keep.join(",")})`) : await del;
    const { error: e2 } = rows.length ? await c.from("play_ticket_tiers").upsert(rows) : { error: null };
    setMsg(e1?.message || e2?.message || "Tickets saved ✓");
    load();
  };

  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold">🎟 Ticket prices</h3>
        <div className="flex gap-2">
          <Btn onClick={() => setTiers([...tiers, { tier_name: "", price_npr: "" }])}>+ Tier</Btn>
          <Btn tone="primary" onClick={save}>Save tickets</Btn>
        </div>
      </div>
      {tiers.map((t, i) => (
        <div key={t.id ?? `n${i}`} className="grid grid-cols-[1fr_7rem_2.5rem] gap-2">
          <input className={inputCls} placeholder="General / Student / Front row" value={t.tier_name} onChange={(e) => setTiers(tiers.map((x, j) => (j === i ? { ...x, tier_name: e.target.value } : x)))} />
          <input className={inputCls} type="number" placeholder="NPR" value={t.price_npr} onChange={(e) => setTiers(tiers.map((x, j) => (j === i ? { ...x, price_npr: e.target.value } : x)))} />
          <button onClick={() => setTiers(tiers.filter((_, j) => j !== i))} className="rounded-xl bg-ticket/15 text-ticket">✕</button>
        </div>
      ))}
      {!tiers.length && <p className="text-sm text-muted">No prices yet.</p>}
      {msg && <p className="text-sm text-primary">{msg}</p>}
    </Card>
  );
}
