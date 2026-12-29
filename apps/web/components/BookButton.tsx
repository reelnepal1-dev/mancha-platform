"use client";

import { sb } from "@/lib/supabaseBrowser";

import { T } from "./i18n";

type Track = { kind: "play" | "event" | "book" | "partner" | "other"; id?: string; title?: string };
type Props = { href: string | null | undefined; labelKey?: string; className?: string; track?: Track; promoCode?: string | null };

/** Adds Mancha's referral tag so partners can see the traffic came from us. */
export function withRef(href: string, kind = "listing") {
  try {
    const u = new URL(href);
    if (!u.searchParams.has("utm_source")) {
      u.searchParams.set("utm_source", "mancha");
      u.searchParams.set("utm_medium", "referral");
      u.searchParams.set("utm_campaign", kind);
    }
    return u.toString();
  } catch {
    return href;
  }
}

function visitorId() {
  try {
    let v = localStorage.getItem("mancha.vid");
    if (!v) {
      v = Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem("mancha.vid", v);
    }
    return v;
  } catch {
    return null;
  }
}

/** Fire-and-forget: count this referral click (migration 009). */
export function logClick(url: string, track?: Track) {
  const c = sb();
  if (!c) return;
  c.rpc("log_click", { p_kind: track?.kind ?? "other", p_item_id: track?.id ?? null, p_item_title: track?.title ?? null, p_url: url, p_visitor: visitorId() }).then(
    () => {},
    () => {},
  );
}

/** External booking redirect, tagged and counted. */
export function BookButton({ href, labelKey = "btn.bookTicket", className = "", track, promoCode }: Props) {
  if (!href) {
    return (
      <span
        className={`inline-flex cursor-not-allowed items-center justify-center rounded-full bg-white/5 px-5 py-2.5 text-sm font-semibold text-muted ring-1 ring-white/10 ${className}`}
      >
        <T k="btn.notOpen" />
      </span>
    );
  }
  const url = withRef(href, track?.kind);
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer nofollow"
        onClick={() => logClick(url, track)}
        className={`inline-flex items-center justify-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-ticket/30 transition hover:scale-[1.03] hover:brightness-110 active:scale-95 ${className}`}
      >
        🎟 <T k={labelKey} />
        <span aria-hidden>↗</span>
      </a>
      {promoCode && (
        <span className="rounded-full border border-dashed border-primary/60 px-3 py-1 text-xs font-semibold text-primary">
          Code <b className="tracking-wider">{promoCode}</b>
        </span>
      )}
    </span>
  );
}
