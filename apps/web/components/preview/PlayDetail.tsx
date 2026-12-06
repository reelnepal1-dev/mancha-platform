"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { useLang } from "@/components/i18n";
import { languageName } from "@/lib/format";
import { todayNPT } from "@/lib/playStatus";
import type { Play } from "@/lib/types";

import { AankhiJhyal, Icon, Marigold, MithilaDivider } from "./art";
import { useStatus } from "./cards";
import { FLAG, dateRange, num, price } from "./lsData";
import { useShell } from "./StageShell";

export type SavedPlay = { id: string; title: string; title_ne: string | null };
export const SAVED_KEY = "ls.saved";
export const readSaved = (): SavedPlay[] => {
  try {
    const v = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};

/** Book button: the stub tears off, then the existing booking link opens. */
function TicketBook({ href }: { href: string | null }) {
  const { t } = useLang();
  const { lessMotion } = useShell();
  const [torn, setTorn] = useState(false);
  if (!href) return <span className="ls-ticket is-disabled">{t("lp.notOpen")}</span>;
  const go = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (lessMotion || e.metaKey || e.ctrlKey) return; // let the browser follow the link straight away
    e.preventDefault();
    setTorn(true);
    window.setTimeout(() => {
      const w = window.open(href, "_blank", "noopener,noreferrer");
      if (!w) window.location.href = href;
      window.setTimeout(() => setTorn(false), 400);
    }, 560);
  };
  return (
    <a href={href} target="_blank" rel="noopener noreferrer nofollow" onClick={go} className={`ls-ticket ${torn ? "is-torn" : ""}`}>
      <span className="ls-ticket-main">🎟 {t("lp.book")}</span>
      <span className="ls-ticket-stub" aria-hidden>
        ↗
      </span>
    </a>
  );
}

function SaveButton({ play }: { play: SavedPlay }) {
  const { t } = useLang();
  const [saved, setSaved] = useState(false);
  useEffect(() => setSaved(readSaved().some((p) => p.id === play.id)), [play.id]);
  const toggle = () => {
    const list = readSaved().filter((p) => p.id !== play.id);
    const next = saved ? list : [play, ...list];
    localStorage.setItem(SAVED_KEY, JSON.stringify(next.slice(0, 50)));
    setSaved(!saved);
  };
  return (
    <button type="button" className={`ls-save ${saved ? "is-on" : ""}`} aria-pressed={saved} onClick={toggle}>
      <Icon name="heart" /> {saved ? t("lp.saved") : t("lp.save")}
    </button>
  );
}

type Petal = { id: number; x: number; dx: number; rot: number; delay: number; hue: string };

/** DEMO marigold rating: fills flowers and drops petals. Not saved anywhere (preview). */
function MarigoldRating() {
  const { t, lang } = useLang();
  const { lessMotion } = useShell();
  const [value, setValue] = useState(0);
  const [petals, setPetals] = useState<Petal[]>([]);
  const seq = useRef(0);

  const pick = (n: number) => {
    setValue(n);
    if (lessMotion) return;
    const colors = ["#E8590C", "#F2A900", "#FFC93C"];
    const fresh = Array.from({ length: 4 + n * 2 }, () => {
      seq.current += 1;
      return { id: seq.current, x: ((n - 0.5) / 5) * 100 + (Math.random() * 16 - 8), dx: Math.random() * 60 - 30, rot: Math.random() * 540 - 270, delay: Math.random() * 0.25, hue: colors[seq.current % 3] };
    });
    setPetals((p) => [...p, ...fresh]);
    window.setTimeout(() => setPetals((p) => p.filter((x) => !fresh.includes(x))), 1600);
  };

  return (
    <section className="ls-rate">
      <h2 className="ls-h">{t("lp.rate")}</h2>
      <p className="ls-muted">{t("lp.rateSub")}</p>
      <div className="ls-rate-row" role="radiogroup" aria-label={t("lp.rate")}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={t("lp.rated", { n: num(n, lang) })} className={`ls-flower ${n <= value ? "is-on" : ""}`} onClick={() => pick(n)}>
            <Marigold on={n <= value} size={46} />
          </button>
        ))}
        <div className="ls-petals" aria-hidden>
          {petals.map((p) => (
            <span key={p.id} className="ls-petal" style={{ left: `${p.x}%`, background: p.hue, animationDelay: `${p.delay}s`, ["--dx" as string]: `${p.dx}px`, ["--rot" as string]: `${p.rot}deg` }} />
          ))}
        </div>
      </div>
      <p className="ls-rate-val" aria-live="polite">{value ? t("lp.rated", { n: num(value, lang) }) : "\u00a0"}</p>
      <p className="ls-note">{t("lp.rateNote")}</p>
    </section>
  );
}

function Leader({ k, v }: { k: string; v: string }) {
  return (
    <li className="ls-leader">
      <span>{k}</span>
      <i aria-hidden />
      <span>{v}</span>
    </li>
  );
}

export function PlayDetail({ play }: { play: Play | null }) {
  const { t, lang } = useLang();
  const status = useStatus();
  const [today, setToday] = useState<string | undefined>(undefined);
  useEffect(() => setToday(todayNPT()), []);

  if (!play) {
    return (
      <div className="ls-empty ls-gone">
        <div className="ls-empty-stage" aria-hidden />
        <p className="ls-h">{t("lp.gone")}</p>
        <Link href="/preview/" className="ls-cta">{t("lp.allShows")}</Link>
      </div>
    );
  }

  const title = lang === "ne" && play.title_ne ? play.title_ne : play.title;
  const alt = lang === "ne" ? (play.title_ne ? play.title : null) : play.title_ne;
  const tiers = [...(play.play_ticket_tiers ?? [])].sort((a, b) => a.sort_order - b.sort_order || a.price_npr - b.price_npr);
  const cast = Array.isArray(play.cast_members) ? play.cast_members : [];
  const crew = Array.isArray(play.crew) ? play.crew : [];
  const venue = play.venue ? `${play.venue.name}, ${play.venue.city}` : t("lp.tba");
  const dates = play.start_date ? dateRange(play.start_date, play.end_date, lang) : t("lp.datesTba");

  return (
    <article className="ls-detail">
      <Link href="/preview/" className="ls-back">{t("lp.allShows")}</Link>

      <section className="ls-detail-hero">
        <div className="ls-detail-frame">
          <AankhiJhyal uid={`play-${play.id.slice(0, 8)}`} src={play.poster_url} alt={title} fallback={(play.title_ne || play.title).slice(0, 2)} />
        </div>
        <div className="ls-detail-copy">
          <div className="ls-chips">
            <span className="ls-chip" style={{ ["--flag" as string]: FLAG.play }}>{t("lp.cat.play")}</span>
            <span className="ls-chip ls-chip-ghost">{status(play, today)}</span>
          </div>
          <h1 className="ls-h ls-detail-title">{title}</h1>
          {alt && <p className="ls-detail-alt">{alt}</p>}
          <dl className="ls-facts">
            <div><dt>{t("lp.venue")}</dt><dd>{venue}</dd></div>
            <div><dt>{t("lp.dates")}</dt><dd>{dates}</dd></div>
            <div><dt>{t("lp.times")}</dt><dd>{play.show_times ?? t("lp.tba")}</dd></div>
            {play.duration_minutes ? <div><dt>{t("lp.duration")}</dt><dd>{num(play.duration_minutes, lang)} {t("lp.min")}</dd></div> : null}
          </dl>
          <div className="ls-actions">
            <TicketBook href={play.booking_url} />
            <SaveButton play={{ id: play.id, title: play.title, title_ne: play.title_ne }} />
          </div>
        </div>
      </section>

      {play.synopsis && (
        <section className="ls-story">
          <MithilaDivider uid="story" color={FLAG.art} />
          <h2 className="ls-h">{t("lp.story")}</h2>
          <p>{play.synopsis}</p>
        </section>
      )}

      <section className="ls-playbill" aria-label={t("lp.playbill")}>
        <p className="ls-playbill-kicker">{t("lp.playbill")}</p>
        <h2 className="ls-playbill-title">{title}</h2>
        {play.theatre_group && <p className="ls-playbill-sub">{play.theatre_group}</p>}
        <ul>
          {play.playwright && <Leader k={t("lp.playwright")} v={play.playwright} />}
          {play.director && <Leader k={t("lp.director")} v={play.director} />}
          {play.language && <Leader k={t("lp.language")} v={languageName(play.language)} />}
        </ul>
        {crew.length > 0 && (
          <>
            <h3>{t("lp.crew")}</h3>
            <ul>{crew.map((c) => <Leader key={`${c.name}-${c.role ?? ""}`} k={c.role ?? t("lp.crew")} v={c.name} />)}</ul>
          </>
        )}
        {cast.length > 0 && (
          <>
            <h3>{t("lp.cast")}</h3>
            <ul>{cast.map((c) => <Leader key={`${c.name}-${c.role ?? ""}`} k={c.role || "—"} v={c.name} />)}</ul>
          </>
        )}
        <p className="ls-playbill-venue">
          {venue}
          <br />
          {dates}
          {play.show_times ? <><br />{play.show_times}</> : null}
        </p>
      </section>

      <section className="ls-tiers">
        <h2 className="ls-h">{t("lp.tickets")}</h2>
        {tiers.length === 0 ? (
          <p className="ls-muted">{t("lp.noPrices")}</p>
        ) : (
          <ul>
            {tiers.map((tier) => (
              <li key={tier.id} className="ls-tier">
                <div>
                  <b>{tier.tier_name}</b>
                  {tier.description && <small>{tier.description}</small>}
                </div>
                <span className="ls-tier-price">{price(tier.price_npr, lang)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <MarigoldRating />

      <p className="ls-current">
        <Link href={`/stage/${play.id}/`}>{t("lp.currentPage")} →</Link>
      </p>
    </article>
  );
}
