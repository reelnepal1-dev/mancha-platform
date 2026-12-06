"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { useLang } from "@/components/i18n";
import { playTiming, todayNPT } from "@/lib/playStatus";

import { AankhiJhyal, LakheyMask, MithilaDivider } from "./art";
import { EventStripCard, PosterCard, useStatus } from "./cards";
import { FLAG, dateRange, type SlimEvent, type SlimPlay } from "./lsData";
import { useShell } from "./StageShell";

function Curtain() {
  const { t } = useLang();
  return (
    <div className="ls-curtain" aria-hidden>
      <div className="ls-valance" />
      <div className="ls-panel ls-panel-l" />
      <div className="ls-panel ls-panel-r" />
      <div className="ls-curtain-center">
        <LakheyMask size={84} />
        <p>{t("lp.rising")}</p>
      </div>
    </div>
  );
}

function Act({ id, n, title, color, children, uid }: { id: string; n: string; title: string; color: string; children: ReactNode; uid: string }) {
  return (
    <section id={id} className="ls-act" style={{ ["--flag" as string]: color }}>
      <MithilaDivider uid={uid} color={color} />
      <header className="ls-act-head">
        <span className="ls-act-n">{n}</span>
        <h2 className="ls-h">{title}</h2>
      </header>
      {children}
    </section>
  );
}

export function PreviewHome({ plays, events, buildToday }: { plays: SlimPlay[]; events: SlimEvent[]; buildToday: string }) {
  const { t, lang } = useLang();
  const { lessMotion } = useShell();
  const status = useStatus();
  const [today, setToday] = useState(buildToday);
  const hero = useRef<HTMLElement>(null);

  // Static build: re-bucket against the visitor's real Kathmandu date.
  useEffect(() => setToday(todayNPT()), []);

  // Spotlight follows pointer / touch (rAF-throttled, no re-renders).
  useEffect(() => {
    const el = hero.current;
    if (!el || lessMotion) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--sx", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
        el.style.setProperty("--sy", `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
      });
    };
    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerdown", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", move);
    };
  }, [lessMotion]);

  const { tonight, week, later, spotlight } = useMemo(() => {
    const timed = plays.map((p) => ({ p, x: playTiming(p, today) })).filter(({ x }) => x.phase === "running" || x.phase === "upcoming");
    const tonight = timed.filter(({ x }) => x.phase === "running").sort((a, b) => Number(b.p.featured) - Number(a.p.featured) || Number(!!b.p.poster_url) - Number(!!a.p.poster_url) || (a.x.daysToClose ?? 1e9) - (b.x.daysToClose ?? 1e9)).map(({ p }) => p);
    const upcoming = timed.filter(({ x }) => x.phase === "upcoming").sort((a, b) => (a.x.daysToOpen ?? 1e9) - (b.x.daysToOpen ?? 1e9));
    const week = upcoming.filter(({ x }) => x.daysToOpen != null && x.daysToOpen <= 7).map(({ p }) => p);
    const later = upcoming.filter(({ x }) => x.daysToOpen == null || x.daysToOpen > 7).map(({ p }) => p);
    const spotlight = [...tonight, ...week, ...later].find((p) => p.poster_url) ?? tonight[0] ?? week[0] ?? later[0] ?? null;
    return { tonight, week, later, spotlight };
  }, [plays, today]);

  const spotTitle = spotlight ? (lang === "ne" && spotlight.title_ne ? spotlight.title_ne : spotlight.title) : "";

  return (
    <div className="ls-home">
      <Curtain />

      <section ref={hero} className="ls-hero">
        <div className="ls-hero-copy">
          <p className="ls-eyebrow">{t("lp.title")}</p>
          <h1 className="ls-brush" aria-label="मंच">
            <span className="ls-brush-text">मंच</span>
            <svg className="ls-brush-stroke" viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden>
              <path d="M6 20C60 8 120 26 170 14S260 10 294 18" />
            </svg>
          </h1>
          <p className="ls-hero-sub">{t("lp.heroSub")}</p>
          <a href="#act-1" className="ls-cta">
            {t("lp.heroCta")} <span aria-hidden>↓</span>
          </a>
          <ul className="ls-flags" aria-hidden>
            {Object.values(FLAG).map((c) => <li key={c} style={{ background: c }} />)}
          </ul>
        </div>

        {spotlight && (
          <Link href={`/preview/play/${spotlight.id}/`} className="ls-spot">
            <div className="ls-spot-frame">
              <AankhiJhyal uid="home-spot" src={spotlight.poster_url} alt={spotTitle} fallback={(spotlight.title_ne || spotlight.title).slice(0, 2)} />
            </div>
            <div className="ls-spot-cap">
              <span className="ls-eyebrow">{t("lp.spotlight")}</span>
              <strong className="ls-h">{spotTitle}</strong>
              <span>
                {status(spotlight, today)}
                {spotlight.venue ? ` · ${spotlight.venue}` : ""}
              </span>
              {spotlight.start_date && <span className="ls-muted">{dateRange(spotlight.start_date, spotlight.end_date, lang)}</span>}
            </div>
          </Link>
        )}
      </section>

      <Act id="act-1" uid="act1" n={t("lp.act1")} title={t("lp.act1t")} color={FLAG.play}>
        {tonight.length ? (
          <div className="ls-grid">{tonight.map((p) => <PosterCard key={p.id} play={p} today={today} />)}</div>
        ) : (
          <div className="ls-empty">
            <div className="ls-empty-stage" aria-hidden />
            <p className="ls-h">{t("lp.empty")}</p>
          </div>
        )}
      </Act>

      <Act id="act-2" uid="act2" n={t("lp.act2")} title={t("lp.act2t")} color={FLAG.art}>
        {week.length ? <div className="ls-grid">{week.map((p) => <PosterCard key={p.id} play={p} today={today} />)}</div> : <p className="ls-muted ls-empty-line">{t("lp.emptyAct")}</p>}
      </Act>

      <Act id="act-3" uid="act3" n={t("lp.act3")} title={t("lp.act3t")} color={FLAG.lit}>
        {later.length ? <div className="ls-grid">{later.map((p) => <PosterCard key={p.id} play={p} today={today} />)}</div> : <p className="ls-muted ls-empty-line">{t("lp.emptyAct")}</p>}
        <Link href="/stage/" className="ls-more-link">{t("lp.seeAllPlays")} →</Link>
      </Act>

      <section className="ls-act ls-artlit" style={{ ["--flag" as string]: FLAG.youth }}>
        <MithilaDivider uid="artlit" color={FLAG.art} />
        <header className="ls-act-head">
          <span className="ls-act-n">✦</span>
          <h2 className="ls-h">{t("lp.artlit")}</h2>
        </header>
        <p className="ls-muted">{t("lp.artlitSub")}</p>
        {events.length ? (
          <div className="ls-strip">{events.map((e) => <EventStripCard key={e.id} ev={e} />)}</div>
        ) : (
          <p className="ls-muted ls-empty-line">{t("lp.emptyAct")}</p>
        )}
        <Link href="/events/" className="ls-more-link">{t("lp.seeAllEvents")} →</Link>
      </section>
    </div>
  );
}
