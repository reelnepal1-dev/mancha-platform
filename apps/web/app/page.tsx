import type { Metadata } from "next";
import Link from "next/link";

import { EventCard } from "@/components/EventCard";
import { NowShowingBanner } from "@/components/NowShowingBanner";
import { MovieCard } from "@/components/MovieCard";
import { PlayCard } from "@/components/PlayCard";
import { Section } from "@/components/Section";
import { getMovies, getPlays, getUpcomingEvents } from "@/lib/data";
import { SHOW_MOVIES } from "@/lib/features";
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
    .sort((a, b) => Number(!!b.p.poster_url) - Number(!!a.p.poster_url) || (a.t.daysToClose ?? 1e9) - (b.t.daysToClose ?? 1e9))
    .map((x) => x.p);
  const soon = timed.filter((x) => x.t.phase === "upcoming").sort((a, b) => (a.t.daysToOpen ?? 1e9) - (b.t.daysToOpen ?? 1e9)).map((x) => x.p);
  const featured = [...running, ...(running.length < 3 ? soon : [])].slice(0, 5);
  const cities = new Set([...live.map((p) => p.venue?.city), ...events.map((e) => e.venue?.city)].filter(Boolean));
  const tiles = [
    { href: "/stage/", emoji: "🎭", label: "Plays", sub: live.length ? `${live.length} on stage` : "theatre near you", tone: "from-violet/40" },
    { href: "/events/", emoji: "🎤", label: "Gigs & fests", sub: "concerts, lit fests", tone: "from-ticket/40" },
    { href: "/events/galleries/", emoji: "🖼️", label: "Art", sub: "galleries & shows", tone: "from-sunset/40" },
    { href: "/stage/learn/", emoji: "✨", label: "Learn acting", sub: "classes & courses", tone: "from-primary/30" },
  ];

  return (
    <div className="space-y-14">
      <NowShowingBanner plays={featured} />

      <section className="animate-rise relative space-y-6">
        {cities.size > 0 && (
        <span className="glass inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs text-muted">
          <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
          Live in {cities.size} cities across Nepal
        </span>
        )}
        <h1 className="max-w-3xl text-4xl font-bold leading-[0.95] tracking-tighter text-text sm:text-6xl">
          What&apos;s on in Nepal <span className="text-gradient">tonight.</span>
        </h1>
        <p className="max-w-xl text-base text-muted sm:text-lg">
          Plays, gigs, exhibitions and fests worth leaving the house for. No spoilers, prices in NPR, tickets in one tap.
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {tiles.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className={`group relative overflow-hidden rounded-3xl bg-gradient-to-br ${t.tone} to-transparent p-4 ring-1 ring-white/10 transition hover:-translate-y-1 hover:ring-white/25`}
            >
              <span className="block text-3xl transition group-hover:scale-110">{t.emoji}</span>
              <span className="mt-6 block font-display text-lg font-bold text-text">{t.label}</span>
              <span className="block text-xs text-muted">{t.sub}</span>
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

      <Section kicker="On stage" title="Live theatre" href="/stage/" empty={live.length === 0}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {live.slice(0, 8).map((p) => (
            <PlayCard key={p.id} play={p} />
          ))}
        </div>
      </Section>

      <Section kicker="Coming up" title="Events near you" href="/events/" empty={events.length === 0}>
        <div className="grid gap-4 md:grid-cols-2">
          {events.map((e) => (
            <EventCard key={e.id} event={e} />
          ))}
        </div>
      </Section>
    </div>
  );
}
