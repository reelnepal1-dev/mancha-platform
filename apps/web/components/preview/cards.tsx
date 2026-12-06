"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";

import { useLang } from "@/components/i18n";
import { playTiming } from "@/lib/playStatus";

import { FLAG, TORN_BOTTOM, dateRange, day, num, price, type SlimEvent, type SlimPlay } from "./lsData";

/** Status line for a play in the chosen language (date maths from lib/playStatus). */
export function useStatus() {
  const { t, lang } = useLang();
  return (p: { start_date: string | null; end_date: string | null; status?: string }, today?: string) => {
    const x = playTiming(p, today);
    if (x.phase === "upcoming") {
      if (x.daysToOpen == null) return t("lp.datesTba");
      return x.daysToOpen === 1 ? t("lp.opensTomorrow") : t("lp.opensIn", { n: num(x.daysToOpen, lang) });
    }
    if (x.phase === "running") {
      if (x.daysToClose == null || x.daysToClose > 7) return t("lp.now");
      if (x.daysToClose === 0) return t("lp.lastToday");
      if (x.daysToClose === 1) return t("lp.closesTomorrow");
      return t("lp.closingIn", { n: num(x.daysToClose, lang) });
    }
    return x.label;
  };
}

/** A play as a mini theatre poster: colour band, torn bottom edge, price on a ticket stub. */
export function PosterCard({ play, today }: { play: SlimPlay; today?: string }) {
  const { t, lang } = useLang();
  const status = useStatus()(play, today);
  const title = lang === "ne" && play.title_ne ? play.title_ne : play.title;
  const initial = (play.title_ne || play.title).trim().slice(0, play.title_ne ? 2 : 1);
  return (
    <Link href={`/preview/play/${play.id}/`} className="ls-card" style={{ ["--flag" as string]: FLAG.play }}>
      <div className="ls-card-paper" style={{ clipPath: TORN_BOTTOM }}>
        <div className="ls-band">
          <span>{t("lp.cat.play")}</span>
          <span className="ls-band-status">{status}</span>
        </div>
        <div className="ls-card-img">
          {play.poster_url ? (
            <img src={play.poster_url} alt="" loading="lazy" decoding="async" onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
          ) : (
            <div className="ls-card-fallback">
              <span className="ls-dev">{initial}</span>
            </div>
          )}
        </div>
        <div className="ls-card-body">
          <h3 className="ls-h">{title}</h3>
          <p className="ls-card-venue">{play.venue ?? t("lp.tba")}</p>
          <p className="ls-card-date">{play.start_date ? dateRange(play.start_date, play.end_date, lang) : t("lp.datesTba")}</p>
        </div>
      </div>
      {play.minPrice != null && (
        <div className="ls-stub" aria-label={`${t("lp.from")} ${price(play.minPrice, lang)}`}>
          <small>{t("lp.from")}</small>
          <b>{price(play.minPrice, lang)}</b>
        </div>
      )}
    </Link>
  );
}

/** Art & Literature strip card: prayer-flag colour on the edge and chip. */
export function EventStripCard({ ev }: { ev: SlimEvent }) {
  const { t, lang } = useLang();
  const title = lang === "ne" && ev.title_ne ? ev.title_ne : ev.title;
  const when = ev.ends_at && ev.ends_at.slice(0, 10) !== ev.starts_at.slice(0, 10) ? `${day(ev.starts_at, lang)} – ${day(ev.ends_at, lang)}` : day(ev.starts_at, lang, { weekday: "short", day: "numeric", month: "short" });
  const inner = (
    <>
      <span className="ls-chip" style={{ ["--flag" as string]: FLAG[ev.form] }}>{t(`lp.cat.${ev.form}`)}</span>
      <h3 className="ls-h">{title}</h3>
      <p className="ls-ev-when">{when}</p>
      {ev.venue && <p className="ls-ev-venue">{ev.venue}</p>}
      <p className="ls-ev-price">{ev.is_free ? t("lp.free") : ev.price_min != null ? `${price(ev.price_min, lang)}+` : ""}</p>
    </>
  );
  const style = { ["--flag" as string]: FLAG[ev.form] };
  return ev.url ? (
    <a href={ev.url} target="_blank" rel="noopener noreferrer nofollow" className="ls-ev" style={style}>{inner}</a>
  ) : (
    <Link href="/events/" className="ls-ev" style={style}>{inner}</Link>
  );
}
