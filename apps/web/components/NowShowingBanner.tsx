"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { formatDate, npr } from "@/lib/format";
import type { Play } from "@/lib/types";

import { PlayStatusBadge } from "./PlayStatusBadge";
import { L, T } from "./i18n";

/** Swipeable, auto-advancing hero of the plays on stage now. */
export function NowShowingBanner({ plays }: { plays: Play[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  const go = (n: number) => {
    const el = track.current;
    if (!el) return;
    const idx = (n + plays.length) % plays.length;
    el.scrollTo({ left: idx * el.clientWidth, behavior: "smooth" });
  };

  useEffect(() => {
    if (paused || plays.length < 2) return;
    const id = setInterval(() => go(i + 1), 5000);
    return () => clearInterval(id);
  });

  if (!plays.length) return null;

  return (
    <section
      className="animate-rise relative -mx-4 sm:mx-0"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      aria-roledescription="carousel"
      aria-label="Now showing"
    >
      <div
        ref={track}
        onScroll={(e) => {
          const el = e.currentTarget;
          setI(Math.round(el.scrollLeft / el.clientWidth));
        }}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto sm:rounded-[2rem]"
      >
        {plays.map((p, n) => {
          const min = p.play_ticket_tiers?.length ? Math.min(...p.play_ticket_tiers.map((t) => t.price_npr)) : null;
          return (
            <article key={p.id} className="relative w-full shrink-0 snap-center overflow-hidden" aria-label={`${n + 1} of ${plays.length}`}>
              {/* blurred backdrop */}
              {p.poster_url ? (
                <img src={p.poster_url} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-125 object-cover opacity-50 blur-2xl" />
              ) : (
                <div className="absolute inset-0 bg-brand opacity-40" />
              )}
              <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/80 to-bg/30" />
              <div className="relative flex min-h-[23rem] items-end gap-5 px-5 pb-12 pt-8 sm:min-h-[26rem] sm:items-center sm:px-10 sm:pb-10">
                <div className="min-w-0 flex-1 space-y-3">
                  <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-primary">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-primary" /> <T k="banner.now" />
                  </p>
                  <h2 className="text-4xl font-bold leading-[0.95] tracking-tighter text-white sm:text-6xl"><L en={p.title} ne={p.title_ne} /></h2>
                  <p className="text-sm text-white/80">
                    🎭 {p.venue?.name ?? <T k="venueTba" />}
                    {p.venue?.city ? `, ${p.venue.city}` : ""}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-white/70">
                    <PlayStatusBadge start_date={p.start_date} end_date={p.end_date} status={p.status} />
                    {p.start_date && (
                      <span>
                        {formatDate(p.start_date)}
                        {p.end_date ? ` – ${formatDate(p.end_date)}` : ""}
                      </span>
                    )}
                    {min != null && <span className="font-bold text-primary">{npr(min)}+</span>}
                  </div>
                  <div className="flex gap-2 pt-1">
                    <Link
                      href={`/stage/${p.id}/`}
                      className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-bg transition hover:scale-[1.03] active:scale-95"
                    >
                      <T k="banner.details" />
                    </Link>
                    {p.booking_url && (
                      <a
                        href={p.booking_url}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-ticket/30 transition hover:scale-[1.03] active:scale-95"
                      >
                        🎟 <T k="btn.book" />
                      </a>
                    )}
                  </div>
                </div>
                {p.poster_url && (
                  <img
                    src={p.poster_url}
                    alt={`${p.title} poster`}
                    className="hidden aspect-[2/3] w-44 shrink-0 -rotate-2 rounded-3xl object-cover shadow-2xl shadow-black/60 ring-1 ring-white/20 sm:block lg:w-52"
                  />
                )}
                {p.poster_url && (
                  <img
                    src={p.poster_url}
                    alt=""
                    aria-hidden
                    className="absolute right-4 top-6 aspect-[2/3] w-28 rotate-3 rounded-2xl object-cover shadow-2xl shadow-black/60 ring-1 ring-white/20 sm:hidden"
                  />
                )}
              </div>
            </article>
          );
        })}
      </div>

      {plays.length > 1 && (
        <div className="absolute bottom-4 left-5 flex items-center gap-1.5 sm:left-10">
          {plays.map((p, n) => (
            <button
              key={p.id}
              onClick={() => go(n)}
              aria-label={`Show ${p.title}`}
              className={`h-1.5 rounded-full transition-all ${n === i ? "w-7 bg-primary" : "w-1.5 bg-white/40"}`}
            />
          ))}
        </div>
      )}
      {plays.length > 1 && (
        <div className="absolute bottom-3 right-5 hidden gap-2 sm:right-10 sm:flex">
          <button onClick={() => go(i - 1)} aria-label="Previous" className="glass h-9 w-9 rounded-full text-text hover:bg-white/10">←</button>
          <button onClick={() => go(i + 1)} aria-label="Next" className="glass h-9 w-9 rounded-full text-text hover:bg-white/10">→</button>
        </div>
      )}
    </section>
  );
}
