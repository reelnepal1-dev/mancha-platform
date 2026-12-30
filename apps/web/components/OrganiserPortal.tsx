"use client";

import type { Session } from "@supabase/supabase-js";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { sb } from "@/lib/supabaseBrowser";

import { SubmitForm } from "./SubmitForm";
import { useLang } from "./i18n";
import { Btn, Card, Field, Pill, inputCls } from "./admin/ui";

type Sub = { id: string; kind: string; title: string; status: string; created_at: string; item_id: string | null; start_date: string | null };
type Stat = { item_id: string; clicks: number; people: number; last_30_days: number };

const liveHref = (s: Sub) => (!s.item_id ? null : s.kind === "play" ? `/stage/${s.item_id}/` : s.kind === "book" ? `/books/` : `/events/${s.item_id}/`);

/** /organiser/: theatres, organisers and schools send listings and see their status and clicks. Admin approval still decides what goes live. */
export function OrganiserPortal() {
  const client = sb();
  const { t } = useLang();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<"in" | "up">("in");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [rows, setRows] = useState<Sub[]>([]);
  const [stats, setStats] = useState<Record<string, Stat>>({});
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (!client) return;
    client.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data } = client.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [client]);

  const load = useCallback(async () => {
    if (!client || !session) return;
    const { data } = await client.from("submissions").select("id,kind,title,status,created_at,item_id,start_date").eq("user_id", session.user.id).order("created_at", { ascending: false });
    setRows((data as Sub[]) ?? []);
    const st = await client.rpc("my_listing_stats");
    setStats(Object.fromEntries(((st.data as Stat[]) ?? []).map((x) => [x.item_id, x])));
  }, [client, session]);
  useEffect(() => { void load(); }, [load]);

  if (!client) return <Card>{t("org.unavailable")}</Card>;
  if (!ready) return <Card className="text-muted">{t("org.loading")}</Card>;

  if (!session)
    return (
      <Card className="mx-auto max-w-md space-y-4">
        <div>
          <h1 className="text-3xl font-bold">{t("org.title")}</h1>
          <p className="mt-1 text-sm text-muted">{t("org.sub")}</p>
        </div>
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const email = String(f.get("email")), password = String(f.get("password"));
            setBusy(true); setMsg("");
            const res = mode === "in"
              ? await client.auth.signInWithPassword({ email, password })
              : await client.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/organiser/` } });
            setBusy(false);
            if (res.error) return setMsg(res.error.message);
            if (mode === "up" && !res.data.session) setMsg(t("org.confirm"));
          }}
        >
          <Field label={t("org.email")}><input name="email" type="email" required className={inputCls} /></Field>
          <Field label={t("org.password")}><input name="password" type="password" required minLength={8} className={inputCls} /></Field>
          {msg && <p className="text-sm text-ticket">{msg}</p>}
          <Btn type="submit" tone="primary" disabled={busy}>{busy ? t("org.wait") : mode === "in" ? t("org.signIn") : t("org.create")}</Btn>
        </form>
        <button type="button" className="text-sm text-primary" onClick={() => { setMode(mode === "in" ? "up" : "in"); setMsg(""); }}>
          {mode === "in" ? t("org.toUp") : t("org.toIn")}
        </button>
      </Card>
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">{t("org.yours")}</h1>
          <p className="text-sm text-muted">{t("org.signedIn", { email: session.user.email ?? "" })}</p>
        </div>
        <div className="flex gap-2">
          <Btn tone="primary" onClick={() => setAdding(!adding)}>{adding ? t("org.close") : t("org.add")}</Btn>
          <Btn onClick={() => client.auth.signOut()}>{t("org.signOut")}</Btn>
        </div>
      </div>
      {adding && <SubmitForm compact onDone={() => void load()} />}
      {rows.length === 0 && !adding && <Card className="text-sm text-muted">{t("org.empty")}</Card>}
      <div className="grid gap-3 md:grid-cols-2">
        {rows.map((s) => {
          const st = s.item_id ? stats[s.item_id] : undefined;
          const href = liveHref(s);
          return (
            <Card key={s.id} className="space-y-2 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <Pill tone={s.status === "approved" ? "lime" : s.status === "rejected" ? "muted" : "pink"}>{s.status === "approved" ? t("org.accepted") : s.status === "pending" ? t("org.review") : t("org.rejected")}</Pill>
                <span className="text-muted">{s.kind}</span>
              </div>
              <p className="font-semibold text-text">{s.title}</p>
              {s.start_date && <p className="text-muted">{t("org.starts", { date: s.start_date })}</p>}
              {st && <p className="text-text">{t("org.stats", { clicks: st.clicks, people: st.people, d30: st.last_30_days })}</p>}
              {href && s.status === "approved" && <Link href={href} className="text-primary">{t("org.view")}</Link>}
            </Card>
          );
        })}
      </div>
      <Card className="text-sm text-muted">{t("org.more")}</Card>
    </div>
  );
}
