import type { Metadata } from "next";
import Link from "next/link";

import { EventCard } from "@/components/EventCard";
import { NowShowingBanner } from "@/components/NowShowingBanner";
import { T } from "@/components/i18n";
import { MovieCard } from "@/components/MovieCard";
import { PartnersStrip } from "@/components/PartnersStrip";
import { PlayCard } from "@/components/PlayCard";
import { Section } from "@/components/Section";
import { getMovies, getPlays, getUpcomingEvents, isFeatured } from "@/lib/data";
import { SHOW_MOVIES } from "@/lib/features";
import { getPartners } from "@/lib/partners";
import { playTiming } from "@/lib/playStatus";

export const metadata: Metadata = {
  title: { absolute: "Mancha (मञ्च) — What's On in Nepal: Theatre & Events" },
  alternates: { canonical: "/" },
};

export default async function Home() {
  const [movies, plays, events] = await Promise.all([SHOW_MOVIES ? getMovies() : Promise.resolve([]), getPlays(), getUpcomingEvents(6)]);
  const nowShowing = movies.filter((m) => m.status === "now_showing").slice(0, 10);

  const live = plays.filter((p) => {
    const ph = playTiming(p).phase;
    return ph === "running" || ph === "upcoming";
  });
  const timed = live.map((p) => ({ p, t: playTiming(p) }));
  const running = timed
    .filter((x) => x.t.phase === "running")
    .sort((a, b) => Number(isFeatured(b.p)) - Number(isFeatured(a.p)) || Number(!!b.p.poster_url) - Number(!!a.p.poster_url) || (a.t.daysToClose ?? 1e9) - (b.t.daysToClose ?? 1e9))
    .map((x) => x.p);
  const soon = timed.filter((x) => x.t.phase === "upcoming").sort((a, b) => (a.t.daysToOpen ?? 1e9) - (b.t.daysToOpen ?? 1e9)).map((x) => x.p);
  const featured = [...running, ...(running.length < 3 ? soon : [])].slice(0, 5);
  const cities = new Set([...live.map((p) => p.venue?.city), ...events.map((e) => e.venue?.city)].filter(Boolean));
  const tiles = [
    { href: "/stage/", emoji: "🎭", k: "home.tile.plays", sub: live.length ? "home.tile.playsSub" : "home.tile.playsSub0", tone: "from-violet/40", wide: true },
    { href: "/events/", emoji: "🎤", k: "home.tile.gigs", sub: "home.tile.gigsSub", tone: "from-ticket/40" },
    { href: "/events/galleries/", emoji: "🖼️", k: "home.tile.art", sub: "home.tile.artSub", tone: "from-sunset/40" },
    { href: "/books/", emoji: "📚", k: "home.tile.books", sub: "home.tile.booksSub", tone: "from-violet/25" },
    { href: "/stage/learn/", emoji: "✨", k: "home.tile.learn", sub: "home.tile.learnSub", tone: "from-primary/30" },
  ];

  return (
    <div className="space-y-14">
      <NowShowingBanner plays={featured} />

      <section className="animate-rise relative space-y-6">
        {cities.size > 0 && (
        <span className="glass inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs text-muted">
          <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
          <T k="home.live" vars={{ n: cities.size }} />
        </span>
        )}
        <h1 className="max-w-3xl text-4xl font-bold leading-[0.95] tracking-tighter text-text sm:text-6xl">
          <T k="home.h1a" /> <span className="text-gradient"><T k="home.h1b" /></span>
        </h1>
        <p className="max-w-xl text-base text-muted sm:text-lg">
          <T k="home.sub" />
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {tiles.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className={`group relative overflow-hidden rounded-3xl bg-gradient-to-br ${t.tone} ${t.wide ? "col-span-2 sm:col-span-1" : ""} to-transparent p-4 ring-1 ring-white/10 transition hover:-translate-y-1 hover:ring-white/25`}
            >
              <span className="block text-3xl transition group-hover:scale-110">{t.emoji}</span>
              <span className="mt-6 block font-display text-lg font-bold text-text"><T k={t.k} /></span>
              <span className="block text-xs text-muted"><T k={t.sub} vars={{ n: live.length }} /></span>
              <span className="absolute right-4 top-4 text-muted transition group-hover:translate-x-1 group-hover:text-text">→</span>
            </Link>
          ))}
        </div>
      </section>

      {SHOW_MOVIES && (
      <Section title="Now Showing" href="/movies/" empty={nowShowing.length === 0}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {nowShowing.map((m) => (
            <MovieCard key={m.id} movie={m} />
          ))}
        </div>
      </Section>
      )}

      <Section kicker={<T k="home.onStage" />} title={<T k="home.liveTheatre" />} href="/stage/" empty={live.length === 0}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {live.slice(0, 8).map((p) => (
            <PlayCard key={p.id} play={p} />
          ))}
        </div>
      </Section>

      <Section kicker={<T k="home.comingUp" />} title={<T k="home.events" />} href="/events/" empty={events.length === 0}>
        <div className="grid gap-4 md:grid-cols-2">
          {events.map((e) => (
            <EventCard key={e.id} event={e} />
          ))}
        </div>
      </Section>

      <PartnersStrip partners={getPartners()} />

      <Link href="/submit/" className="group relative block overflow-hidden rounded-[2rem] p-6 ring-1 ring-white/10 sm:p-10">
        <div className="absolute inset-0 bg-gradient-to-br from-violet/35 via-ticket/15 to-sunset/10" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl"><T k="home.ctaTitle" /></h2>
            <p className="mt-1 text-muted"><T k="home.ctaSub" /></p>
          </div>
          <span className="inline-block shrink-0 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-bg transition group-hover:scale-105">
            + <T k="nav.list" />
          </span>
        </div>
      </Link>
    </div>
  );
}
