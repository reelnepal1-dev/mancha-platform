"use client";

/* eslint-disable @next/next/no-img-element */
import type { Session } from "@supabase/supabase-js";
import { useCallback, useEffect, useState } from "react";

import { EVENT_CATEGORY_LABEL } from "@/lib/format";
import { sb } from "@/lib/supabaseBrowser";

import { Crud, type FieldDef } from "./Crud";
import { PartnersAdmin } from "./PartnersAdmin";
import { Commissions } from "./Commissions";
import { Leads } from "./Leads";
import { Queries } from "./Queries";
import { Submissions } from "./Submissions";
import { TiersEditor } from "./TiersEditor";
import { Btn, Card, Field, inputCls, Pill } from "./ui";

type Tab = "home" | "plays" | "events" | "venues" | "inbox" | "queries" | "books" | "orders" | "partners" | "clicks" | "leads" | "money" | "settings";
const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "home", label: "Dashboard", icon: "◎" },
  { id: "inbox", label: "Inbox", icon: "✉" },
  { id: "queries", label: "Queries", icon: "💬" },
  { id: "plays", label: "Plays", icon: "🎭" },
  { id: "events", label: "Events", icon: "✦" },
  { id: "venues", label: "Venues", icon: "📍" },
  { id: "books", label: "Books", icon: "📚" },
  { id: "orders", label: "Orders", icon: "🧾" },
  { id: "partners", label: "Partners", icon: "☕" },
  { id: "clicks", label: "Referrals", icon: "📈" },
  { id: "leads", label: "Leads", icon: "🎓" },
  { id: "money", label: "Commissions", icon: "₹" },
  { id: "settings", label: "Settings", icon: "⚙" },
];

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(new Date());
const featuredFields: FieldDef[] = [
  { key: "is_published", label: "Published (visible on site)", type: "bool" },
  { key: "is_featured", label: "★ Featured (paid spot)", type: "bool", hint: "Pinned first + Home banner" },
  { key: "featured_until", label: "Featured until", type: "date", hint: "Empty = no end" },
];

const PLAY_FIELDS: FieldDef[] = [
  { key: "title", label: "Title", type: "text", required: true },
  { key: "title_ne", label: "Title (नेपाली)", type: "text" },
  { key: "theatre_group", label: "Theatre group", type: "text" },
  { key: "venue_id", label: "Venue", type: "venue" },
  { key: "start_date", label: "First show", type: "date" },
  { key: "end_date", label: "Last show", type: "date" },
  { key: "show_times", label: "Show times", type: "text", hint: "e.g. Daily 5:15 PM except Thu · Sat 1 PM" },
  { key: "duration_minutes", label: "Duration (min)", type: "number" },
  { key: "director", label: "Director", type: "text" },
  { key: "playwright", label: "Playwright", type: "text" },
  { key: "language", label: "Language", type: "select", options: [{ value: "ne", label: "Nepali" }, { value: "en", label: "English" }, { value: "mai", label: "Maithili" }, { value: "new", label: "Newari" }, { value: "other", label: "Other" }] },
  { key: "genres", label: "Genres", type: "tags" },
  { key: "synopsis", label: "Synopsis (no spoilers!)", type: "textarea" },
  { key: "cast_members", label: "Cast", type: "people" },
  { key: "crew", label: "Crew", type: "people", hint: "Name — Role, one per line (needs migration 003)" },
  { key: "poster_url", label: "Poster", type: "image" },
  { key: "booking_url", label: "Booking link", type: "url" },
  { key: "promo_code", label: "Partner promo code", type: "text", hint: "Shown next to Book, e.g. MANCHA. Sales with it are your commission" },
  { key: "status", label: "Status", type: "select", options: ["upcoming", "running", "ended", "cancelled"].map((v) => ({ value: v, label: v })), hint: "Dates update this automatically; use Cancelled to hide" },
  ...featuredFields,
];

const EVENT_FIELDS: FieldDef[] = [
  { key: "title", label: "Title", type: "text", required: true },
  { key: "title_ne", label: "Title (नेपाली)", type: "text" },
  { key: "category", label: "Category", type: "select", options: Object.entries(EVENT_CATEGORY_LABEL).map(([value, label]) => ({ value, label })), hint: "Exhibition/Expo/Literature need migration 004" },
  { key: "venue_id", label: "Venue", type: "venue" },
  { key: "starts_at", label: "Starts (Nepal time)", type: "datetime", required: true },
  { key: "ends_at", label: "Ends (Nepal time)", type: "datetime" },
  { key: "organizer", label: "Organizer", type: "text" },
  { key: "performers", label: "Performers / artists", type: "tags" },
  { key: "is_free", label: "Free entry", type: "bool" },
  { key: "price_min_npr", label: "Price from (NPR)", type: "number" },
  { key: "price_max_npr", label: "Price up to (NPR)", type: "number" },
  { key: "description", label: "Description (no spoilers)", type: "textarea" },
  { key: "poster_url", label: "Poster", type: "image" },
  { key: "booking_url", label: "Tickets / register link", type: "url" },
  { key: "promo_code", label: "Partner promo code", type: "text", hint: "Shown next to Book, e.g. MANCHA. Sales with it are your commission" },
  { key: "status", label: "Status", type: "select", options: ["upcoming", "ongoing", "ended", "cancelled"].map((v) => ({ value: v, label: v })) },
  ...featuredFields,
];

const VENUE_FIELDS: FieldDef[] = [
  { key: "name", label: "Name", type: "text", required: true },
  { key: "name_ne", label: "Name (नेपाली)", type: "text" },
  { key: "type", label: "Type", type: "select", options: ["theatre", "event_space", "outdoor", "cinema", "other"].map((v) => ({ value: v, label: v.replace("_", " ") })), hint: "Only 'theatre' shows on Theatres by city" },
  { key: "city", label: "City", type: "text", required: true },
  { key: "district", label: "District", type: "text" },
  { key: "address", label: "Address", type: "text", wide: true },
  { key: "phone", label: "Phone", type: "text" },
  { key: "website_url", label: "Website", type: "url" },
  { key: "booking_url", label: "Booking link", type: "url" },
  { key: "latitude", label: "Latitude", type: "number" },
  { key: "longitude", label: "Longitude", type: "number" },
  { key: "image_url", label: "Photo", type: "image" },
];

const BOOK_FIELDS: FieldDef[] = [
  { key: "title", label: "Title", type: "text", required: true },
  { key: "title_ne", label: "Title (नेपाली)", type: "text" },
  { key: "author", label: "Author", type: "text" },
  { key: "publisher", label: "Publisher", type: "text" },
  { key: "isbn", label: "ISBN", type: "text" },
  { key: "language", label: "Language", type: "select", options: [{ value: "ne", label: "Nepali" }, { value: "en", label: "English" }, { value: "other", label: "Other" }] },
  { key: "genres", label: "Genres", type: "tags", hint: "e.g. Play script, Novel, Poetry" },
  { key: "price_npr", label: "Price (NPR)", type: "number" },
  { key: "compare_at_npr", label: "Was (NPR)", type: "number", hint: "Shows a strike-through discount" },
  { key: "stock", label: "Stock", type: "number" },
  { key: "description", label: "Description", type: "textarea" },
  { key: "cover_url", label: "Cover", type: "image" },
  { key: "is_published", label: "Published (visible on site)", type: "bool" },
  { key: "is_featured", label: "★ Featured", type: "bool" },
];

const ORDER_FIELDS: FieldDef[] = [
  { key: "customer_name", label: "Customer", type: "text", required: true },
  { key: "customer_phone", label: "Phone", type: "text", required: true },
  { key: "customer_email", label: "Email", type: "text" },
  { key: "city", label: "City", type: "text" },
  { key: "address", label: "Address", type: "text", wide: true },
  { key: "total_npr", label: "Total (NPR)", type: "number" },
  { key: "payment_method", label: "Payment", type: "select", options: ["cod", "esewa", "khalti", "fonepay", "bank"].map((v) => ({ value: v, label: v.toUpperCase() })) },
  { key: "payment_status", label: "Paid?", type: "select", options: ["unpaid", "paid", "refunded"].map((v) => ({ value: v, label: v })) },
  { key: "order_status", label: "Order status", type: "select", options: ["new", "confirmed", "shipped", "delivered", "cancelled"].map((v) => ({ value: v, label: v })) },
  { key: "note", label: "Items / note", type: "textarea" },
];

const thumb = (src: unknown) =>
  src ? <img src={String(src)} alt="" className="h-12 w-9 shrink-0 rounded-md object-cover" /> : <span className="flex h-12 w-9 shrink-0 items-center justify-center rounded-md bg-white/5">🎭</span>;

export function AdminApp() {
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>("home");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const client = sb();

  useEffect(() => {
    if (!client) return;
    client.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = client.auth.onAuthStateChange((_e, s) => setSession(s));
    const h = window.location.hash.slice(1) as Tab;
    if (TABS.some((t) => t.id === h)) setTab(h);
    return () => data.subscription.unsubscribe();
  }, [client]);

  useEffect(() => {
    if (!session || !client) {
      return setIsAdmin(null);
    }
    client.rpc("is_admin").then(({ data, error }) => {
      const ok = error ? false : !!data;
      setIsAdmin(ok);
    });
  }, [session, client]);

  const log = useCallback(
    (action: string, entity: string, id?: string) => {
      client?.from("admin_activity").insert({ action, entity, entity_id: id ?? null, user_email: session?.user.email }).then(() => {});
    },
    [client, session],
  );

  const [pending, setPending] = useState(0);
  useEffect(() => {
    if (!isAdmin || !client) return;
    client.from("submissions").select("id", { count: "exact", head: true }).eq("status", "pending").then(({ count }) => setPending(count ?? 0));
  }, [isAdmin, client, tab]);

  const go = (t: Tab) => {
    setTab(t);
    history.replaceState(null, "", `#${t}`);
  };

  if (!client) return <Card>Supabase is not configured for this build.</Card>;

  if (!session)
    return (
      <div className="mx-auto max-w-sm space-y-6 pt-10">
        <div className="text-center">
          <img src="/logo-mark.svg" alt="" className="mx-auto h-14 w-14" />
          <h1 className="mt-3 text-3xl font-bold">Mancha Admin</h1>
          <p className="text-sm text-muted">Staff only</p>
        </div>
        <Card>
          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              setErr("");
              const { error } = await client.auth.signInWithPassword({ email, password });
              if (error) setErr(error.message);
            }}
          >
            <Field label="Email">
              <input className={inputCls} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <Field label="Password">
              <input className={inputCls} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </Field>
            {err && <p className="text-sm text-ticket">{err}</p>}
            <Btn tone="brand" type="submit" className="w-full">Sign in</Btn>
          </form>
        </Card>
      </div>
    );

  if (isAdmin === null) return <p className="pt-10 text-center text-muted">Checking access…</p>;
  if (!isAdmin)
    return (
      <Card className="mx-auto max-w-md space-y-3 text-center">
        <p className="text-lg font-bold">No admin access</p>
        <p className="text-sm text-muted">{session.user.email} is signed in but isn&apos;t an admin yet. Run migration 005 (it grants reelnepal1@gmail.com), or add this user to the admins table.</p>
        <Btn onClick={() => client.auth.signOut()}>Sign out</Btn>
      </Card>
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Admin</p>
          <h1 className="text-3xl font-bold">{TABS.find((t) => t.id === tab)?.label}</h1>
        </div>
        <div className="flex items-center gap-2">
          <PublishButton log={log} />
          <Btn onClick={() => client.auth.signOut()}>Sign out</Btn>
        </div>
      </div>

      <nav className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => go(t.id)} className={`shrink-0 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${tab === t.id ? "bg-primary text-bg" : "bg-white/5 text-muted hover:text-text"}`}>
            {t.icon} {t.label}
            {t.id === "inbox" && pending > 0 && <span className="ml-1.5 rounded-full bg-ticket px-1.5 text-[10px] font-bold text-white">{pending}</span>}
          </button>
        ))}
      </nav>

      {tab === "home" && <Dashboard go={go} />}
      {tab === "inbox" && <Submissions log={log} />}
      {tab === "queries" && <Queries log={log} />}
      {tab === "clicks" && <Clicks />}
      {tab === "leads" && <Leads log={log} />}
      {tab === "money" && <Commissions log={log} />}
      {tab === "plays" && (
        <Crud
          table="plays"
          title="Plays"
          select="*,venue:venues(name,city)"
          order={{ col: "start_date" }}
          fields={PLAY_FIELDS}
          defaults={{ language: "ne", status: "upcoming", is_published: true }}
          markManaged
          log={log}
          filters={[
            { label: "On now & soon", test: (r) => !r.end_date || String(r.end_date) >= today() },
            { label: "Featured", test: (r) => !!r.is_featured },
            { label: "Drafts", test: (r) => r.is_published === false },
            { label: "All", test: () => true },
          ]}
          summary={(r) => (
            <>
              {thumb(r.poster_url)}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{String(r.title)}</span>
                <span className="block truncate text-xs text-muted">
                  {(r.venue as { name?: string } | null)?.name ?? "No venue"} · {String(r.start_date ?? "?")} → {String(r.end_date ?? "?")}
                </span>
              </span>
              {r.is_featured ? <Pill tone="pink">★</Pill> : null}
              {r.is_published === false ? <Pill>Draft</Pill> : <Pill tone="lime">{String(r.status)}</Pill>}
            </>
          )}
          extra={(r) => <TiersEditor playId={r.id} />}
        />
      )}
      {tab === "events" && (
        <Crud
          table="events"
          title="Events"
          select="*,venue:venues(name,city)"
          order={{ col: "starts_at" }}
          fields={EVENT_FIELDS}
          defaults={{ category: "concert", status: "upcoming", is_published: true }}
          markManaged
          log={log}
          filters={[
            { label: "Upcoming", test: (r) => String(r.ends_at ?? r.starts_at) >= new Date(Date.now() - 864e5).toISOString() },
            { label: "Featured", test: (r) => !!r.is_featured },
            { label: "Drafts", test: (r) => r.is_published === false },
            { label: "All", test: () => true },
          ]}
          summary={(r) => (
            <>
              {thumb(r.poster_url)}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{String(r.title)}</span>
                <span className="block truncate text-xs text-muted">
                  {EVENT_CATEGORY_LABEL[String(r.category)] ?? String(r.category)} · {new Date(String(r.starts_at)).toLocaleDateString("en-GB", { timeZone: "Asia/Kathmandu", day: "numeric", month: "short" })} · {(r.venue as { city?: string } | null)?.city ?? ""}
                </span>
              </span>
              {r.is_featured ? <Pill tone="pink">★</Pill> : null}
              {r.is_published === false ? <Pill>Draft</Pill> : r.is_free ? <Pill tone="lime">Free</Pill> : null}
            </>
          )}
        />
      )}
      {tab === "venues" && (
        <Crud
          table="venues"
          title="Venues"
          order={{ col: "city", asc: true }}
          fields={VENUE_FIELDS}
          defaults={{ type: "theatre", city: "Kathmandu" }}
          searchKeys={["name", "city"]}
          log={log}
          summary={(r) => (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{String(r.name)}</span>
                <span className="block truncate text-xs text-muted">{String(r.city)} · {String(r.address ?? "")}</span>
              </span>
              <Pill>{String(r.type).replace("_", " ")}</Pill>
            </>
          )}
        />
      )}
      {tab === "books" && (
        <Crud
          table="books"
          title="Books"
          order={{ col: "created_at" }}
          fields={BOOK_FIELDS}
          defaults={{ language: "ne", stock: 0, is_published: false }}
          searchKeys={["title", "author"]}
          log={log}
          summary={(r) => (
            <>
              {thumb(r.cover_url)}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{String(r.title)}</span>
                <span className="block truncate text-xs text-muted">{String(r.author ?? "")} · NPR {String(r.price_npr ?? "—")} · stock {String(r.stock)}</span>
              </span>
              {r.is_published ? <Pill tone="lime">Live</Pill> : <Pill>Draft</Pill>}
            </>
          )}
        />
      )}
      {tab === "orders" && (
        <Crud
          table="book_orders"
          title="Orders"
          order={{ col: "created_at" }}
          fields={ORDER_FIELDS}
          defaults={{ payment_method: "cod", payment_status: "unpaid", order_status: "new" }}
          searchKeys={["customer_name", "customer_phone"]}
          log={log}
          filters={[
            { label: "Open", test: (r) => !["delivered", "cancelled"].includes(String(r.order_status)) },
            { label: "All", test: () => true },
          ]}
          summary={(r) => (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{String(r.customer_name)} · NPR {String(r.total_npr)}</span>
                <span className="block truncate text-xs text-muted">{String(r.customer_phone)} · {String(r.city ?? "")} · {new Date(String(r.created_at)).toLocaleDateString("en-GB")}</span>
              </span>
              <Pill tone={r.payment_status === "paid" ? "lime" : "muted"}>{String(r.payment_status)}</Pill>
              <Pill tone="violet">{String(r.order_status)}</Pill>
            </>
          )}
        />
      )}
      {tab === "partners" && <PartnersAdmin />}
      {tab === "settings" && <Settings log={log} />}
    </div>
  );
}

function Dashboard({ go }: { go: (t: Tab) => void }) {
  const [s, setS] = useState<Record<string, number | string>>({});
  useEffect(() => {
    const c = sb()!;
    const t = today();
    const now = new Date().toISOString();
    const count = (q: PromiseLike<{ count: number | null }>) => Promise.resolve(q).then((r) => r.count ?? 0);
    Promise.all([
      count(c.from("plays").select("id", { count: "exact", head: true }).or(`end_date.is.null,end_date.gte.${t}`).neq("status", "cancelled")),
      count(c.from("events").select("id", { count: "exact", head: true }).or(`ends_at.gte.${now},starts_at.gte.${now}`)),
      count(c.from("submissions").select("id", { count: "exact", head: true }).eq("status", "pending")),
      count(c.from("plays").select("id", { count: "exact", head: true }).eq("is_featured", true)),
      count(c.from("events").select("id", { count: "exact", head: true }).eq("is_featured", true)),
      count(c.from("books").select("id", { count: "exact", head: true })),
      count(c.from("book_orders").select("id", { count: "exact", head: true }).eq("order_status", "new")),
      count(c.from("venues").select("id", { count: "exact", head: true })),
    ]).then(([plays, events, inbox, fp, fe, books, orders, venues]) => setS({ plays, events, inbox, featured: fp + fe, books, orders, venues }));
  }, []);
  const tiles: { k: string; label: string; tab: Tab; tone: string }[] = [
    { k: "inbox", label: "New submissions", tab: "inbox", tone: "from-ticket/40" },
    { k: "plays", label: "Plays on / soon", tab: "plays", tone: "from-violet/40" },
    { k: "events", label: "Upcoming events", tab: "events", tone: "from-sunset/40" },
    { k: "featured", label: "Featured (paid)", tab: "plays", tone: "from-primary/30" },
    { k: "venues", label: "Venues", tab: "venues", tone: "from-white/10" },
    { k: "books", label: "Books", tab: "books", tone: "from-white/10" },
    { k: "orders", label: "New orders", tab: "orders", tone: "from-white/10" },
  ];
  return (
    <div className="space-y-6">
      <Alerts go={go} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tiles.map((t) => (
          <button key={t.k} onClick={() => go(t.tab)} className={`rounded-2xl bg-gradient-to-br ${t.tone} to-transparent p-4 text-left ring-1 ring-white/10 transition hover:-translate-y-0.5`}>
            <span className="block font-display text-4xl font-bold">{s[t.k] ?? "…"}</span>
            <span className="text-xs text-muted">{t.label}</span>
          </button>
        ))}
      </div>
      <Card className="space-y-2 text-sm text-muted">
        <p className="font-semibold text-text">How it works</p>
        <p>1. Edit plays, events, venues or books — anything you save here is never overwritten by the auto-sync.</p>
        <p>2. Theatres send shows through the public “List your show” form; approve them in Inbox to create a draft.</p>
        <p>3. Turn on ★ Featured for paid spots — they pin to the top and the Home banner.</p>
        <p>4. Tap <b className="text-text">Publish</b> to rebuild the site (about 2 minutes).</p>
      </Card>
    </div>
  );
}

type AlertRow = { id: string; title: string; featured_until: string; kind: "play" | "event" };

/** What needs Reel today: new queries and paid Featured spots that end soon. */
function Alerts({ go }: { go: (t: Tab) => void }) {
  const [subs, setSubs] = useState<{ id: string; title: string; contact_name: string | null; contact_phone: string | null; wants_featured: boolean }[]>([]);
  const [ending, setEnding] = useState<AlertRow[]>([]);
  useEffect(() => {
    const c = sb()!;
    const t = today();
    const d = new Date(`${t}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + 3);
    const soon = d.toISOString().slice(0, 10);
    c.from("submissions").select("id,title,contact_name,contact_phone,wants_featured").eq("status", "pending").order("created_at", { ascending: false }).limit(5)
      .then(({ data }) => setSubs((data as typeof subs) ?? []));
    Promise.all(
      (["plays", "events"] as const).map((tb) =>
        c.from(tb).select("id,title,featured_until").eq("is_featured", true).not("featured_until", "is", null).lte("featured_until", soon)
          .then(({ data }) => ((data as AlertRow[]) ?? []).map((r) => ({ ...r, kind: tb === "plays" ? "play" : "event" }) as AlertRow)),
      ),
    ).then((a) => setEnding(a.flat().sort((x, y) => x.featured_until.localeCompare(y.featured_until))));
  }, []);
  if (!subs.length && !ending.length) return null;
  const t = today();
  const daysLeft = (dt: string) => Math.round((Date.parse(`${dt}T00:00:00Z`) - Date.parse(`${t}T00:00:00Z`)) / 864e5);
  return (
    <Card className="space-y-4 ring-1 ring-ticket/40">
      <p className="font-display text-lg font-bold">🔔 Needs you</p>
      {subs.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">New queries</p>
          {subs.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2 text-sm">
              <button onClick={() => go("inbox")} className="min-w-0 text-left">
                <span className="font-semibold">{s.title}</span>
                {s.wants_featured && <span className="ml-2 text-xs text-ticket">★ wants Featured</span>}
                <span className="block text-xs text-muted">{[s.contact_name, s.contact_phone].filter(Boolean).join(" · ")}</span>
              </button>
              {s.contact_phone && <a href={`tel:${s.contact_phone}`} className="rounded-lg bg-white/10 px-3 py-1 text-xs font-semibold">Call</a>}
            </div>
          ))}
        </div>
      )}
      {ending.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Featured ending</p>
          {ending.map((r) => {
            const n = daysLeft(r.featured_until);
            return (
              <button key={r.kind + r.id} onClick={() => go(r.kind === "play" ? "plays" : "events")} className="flex w-full items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2 text-left text-sm">
                <span className="font-semibold">{r.title}</span>
                <span className={`shrink-0 text-xs font-bold ${n < 0 ? "text-muted" : "text-sunset"}`}>
                  {n < 0 ? "ended — renew?" : n === 0 ? "ends today" : `${n} day${n > 1 ? "s" : ""} left`}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </Card>
  );
}

type Click = { created_at: string; kind: string; item_id: string | null; item_title: string | null; partner: string | null; visitor: string | null };

/** Referral report: who Mancha sent where. Use it to agree commission with theatres and publishers. */
function Clicks() {
  const [days, setDays] = useState(30);
  const [rows, setRows] = useState<Click[] | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    const since = new Date(Date.now() - days * 864e5).toISOString();
    sb()!.from("outbound_clicks").select("created_at,kind,item_id,item_title,partner,visitor").gte("created_at", since).order("created_at", { ascending: false }).limit(10000)
      .then(({ data, error }) => { setErr(error?.message ?? ""); setRows((data as Click[]) ?? []); });
  }, [days]);
  const group = (key: (c: Click) => string) => {
    const m = new Map<string, { clicks: number; people: Set<string> }>();
    for (const c of rows ?? []) {
      const k = key(c) || "—";
      const g = m.get(k) ?? { clicks: 0, people: new Set() };
      g.clicks++;
      if (c.visitor) g.people.add(c.visitor);
      m.set(k, g);
    }
    return [...m.entries()].map(([k, g]) => ({ k, clicks: g.clicks, people: g.people.size })).sort((a, b) => b.clicks - a.clicks);
  };
  const Table = ({ title, data }: { title: string; data: { k: string; clicks: number; people: number }[] }) => (
    <Card className="space-y-2">
      <p className="font-semibold">{title}</p>
      {data.length ? (
        <table className="w-full text-sm">
          <thead><tr className="text-left text-xs text-muted"><th className="py-1">Name</th><th className="text-right">Clicks</th><th className="text-right">People</th></tr></thead>
          <tbody>{data.slice(0, 20).map((r) => (<tr key={r.k} className="border-t border-white/5"><td className="py-1.5 pr-2">{r.k}</td><td className="text-right font-semibold">{r.clicks}</td><td className="text-right text-muted">{r.people}</td></tr>))}</tbody>
        </table>
      ) : <p className="text-sm text-muted">No clicks yet.</p>}
    </Card>
  );
  const total = rows?.length ?? 0;
  const people = new Set((rows ?? []).map((r) => r.visitor).filter(Boolean)).size;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[7, 30, 90].map((d) => (
          <button key={d} onClick={() => setDays(d)} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${days === d ? "bg-primary text-bg" : "bg-white/5 text-muted"}`}>Last {d} days</button>
        ))}
      </div>
      {err && <Card className="text-sm text-ticket">{err.includes("outbound_clicks") ? "Run migration 009 (in the SQL file) to start counting." : err}</Card>}
      <div className="grid grid-cols-2 gap-3">
        <Card><span className="block font-display text-4xl font-bold">{rows ? total : "…"}</span><span className="text-xs text-muted">Book clicks sent</span></Card>
        <Card><span className="block font-display text-4xl font-bold">{rows ? people : "…"}</span><span className="text-xs text-muted">Different people</span></Card>
      </div>
      <Table title="By partner site" data={group((c) => c.partner ?? "")} />
      <Table title="By show or event" data={group((c) => c.item_title ?? "")} />
      <p className="text-xs text-muted">Every Book button adds utm_source=mancha to the partner's link, so they can also see your traffic in their own analytics.</p>
    </div>
  );
}

function PublishButton({ log }: { log: (a: string, e: string) => void }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "nohook">("idle");
  const publish = async () => {
    setState("busy");
    const c = sb()!;
    const { data } = await c.from("admin_settings").select("value").eq("key", "deploy_hook").maybeSingle();
    const hook = (data?.value as string | undefined)?.trim();
    if (!hook) return setState("nohook");
    try {
      await fetch(hook, { method: "POST", mode: "no-cors" });
      await c.from("admin_settings").upsert({ key: "last_published", value: new Date().toISOString(), updated_at: new Date().toISOString() });
      log("publish", "site");
      setState("done");
      setTimeout(() => setState("idle"), 8000);
    } catch {
      setState("idle");
    }
  };
  return (
    <Btn tone="brand" onClick={publish} disabled={state === "busy"}>
      {state === "busy" ? "Publishing…" : state === "done" ? "✓ Live in ~2 min" : state === "nohook" ? "Add deploy hook in Settings" : "🚀 Publish"}
    </Btn>
  );
}

function Settings({ log }: { log: (a: string, e: string) => void }) {
  const [hook, setHook] = useState("");
  const [last, setLast] = useState("");
  const [activity, setActivity] = useState<{ id: number; action: string; entity: string; user_email: string; created_at: string }[]>([]);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    const c = sb()!;
    c.from("admin_settings").select("key,value").then(({ data }) => {
      for (const r of data ?? []) {
        if (r.key === "deploy_hook") setHook(r.value ? "••••••••  (saved)" : "");
        if (r.key === "last_published") setLast(r.value);
      }
    });
    c.from("admin_activity").select("*").order("created_at", { ascending: false }).limit(25).then(({ data }) => setActivity((data as never) ?? []));
  }, []);
  return (
    <div className="space-y-4">
      <Card className="space-y-3">
        <h3 className="text-lg font-bold">Publishing</h3>
        <Field label="Cloudflare deploy hook URL" hint="Cloudflare → Workers & Pages → mancha-platform → Settings → Builds → Deploy hooks. Stored privately; only admins can read it.">
          <input className={inputCls} value={hook} onFocus={() => hook.startsWith("•") && setHook("")} onChange={(e) => setHook(e.target.value)} placeholder="https://api.cloudflare.com/client/v4/pages/webhooks/deploy_hooks/…" />
        </Field>
        <div className="flex items-center gap-3">
          <Btn
            tone="primary"
            onClick={async () => {
              if (!hook.startsWith("https://")) return setMsg("Paste the full https:// hook URL");
              const { error } = await sb()!.from("admin_settings").upsert({ key: "deploy_hook", value: hook.trim(), updated_at: new Date().toISOString() });
              setMsg(error ? error.message : "Saved ✓");
              if (!error) {
                setHook("••••••••  (saved)");
                log("update", "settings");
              }
            }}
          >
            Save hook
          </Btn>
          {msg && <span className="text-sm text-primary">{msg}</span>}
        </div>
        {last && <p className="text-xs text-muted">Last published {new Date(last).toLocaleString("en-GB", { timeZone: "Asia/Kathmandu" })} (Nepal time)</p>}
      </Card>
      <Card className="space-y-2">
        <h3 className="text-lg font-bold">Recent activity</h3>
        {activity.map((a) => (
          <p key={a.id} className="text-xs text-muted">
            <span className="text-text">{a.action}</span> {a.entity} · {a.user_email} · {new Date(a.created_at).toLocaleString("en-GB", { timeZone: "Asia/Kathmandu" })}
          </p>
        ))}
        {!activity.length && <p className="text-xs text-muted">Nothing yet.</p>}
      </Card>
    </div>
  );
}
