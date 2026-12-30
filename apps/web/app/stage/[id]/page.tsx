import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BookButton } from "@/components/BookButton";
import { PlayStatusBadge } from "@/components/PlayStatusBadge";
import { Poster } from "@/components/Poster";
import { PlayRatingBox } from "@/components/RateBrowser";
import { Reviews } from "@/components/Reviews";
import { ShareButton } from "@/components/ShareButton";
import { getPlay, getPlays, getReviews } from "@/lib/data";
import { formatDate, languageName, npr, truncate } from "@/lib/format";
import "./playbill.css";

export const dynamicParams = false;
const PLACEHOLDER = "_";

export async function generateStaticParams() {
  const plays = await getPlays();
  return plays.length ? plays.map((p) => ({ id: p.id })) : [{ id: PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/stage/[id]">): Promise<Metadata> {
  const { id } = await params;
  const play = id === PLACEHOLDER ? null : await getPlay(id);
  if (!play) return { title: "Play not found", robots: { index: false } };

  const where = play.venue ? ` at ${play.venue.name}, ${play.venue.city}` : "";
  const title = `${play.title} — Theatre Play${where} | Tickets & Showtimes`;
  const description = truncate(play.synopsis) || `${play.title}${where}: cast, show timings and NPR ticket prices.`;
  return {
    title,
    description,
    alternates: { canonical: `/stage/${play.id}/` },
    openGraph: { title, description, images: play.poster_url ? [{ url: play.poster_url }] : undefined },
  };
}

export default async function PlayPage({ params }: PageProps<"/stage/[id]">) {
  const { id } = await params;
  const play = id === PLACEHOLDER ? null : await getPlay(id);
  if (!play) notFound();

  const reviews = await getReviews("play", play.id);
  const tiers = [...(play.play_ticket_tiers ?? [])].sort((a, b) => a.sort_order - b.sort_order || a.price_npr - b.price_npr);
  const cast = Array.isArray(play.cast_members) ? play.cast_members : [];
  const crew = Array.isArray(play.crew) ? play.crew : [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TheaterEvent",
    name: play.title,
    startDate: play.start_date ?? undefined,
    endDate: play.end_date ?? undefined,
    image: play.poster_url ?? undefined,
    description: play.synopsis ?? undefined,
    location: play.venue
      ? { "@type": "Place", name: play.venue.name, address: [play.venue.address, play.venue.city].filter(Boolean).join(", ") }
      : undefined,
    performer: cast.map((c) => ({ "@type": "Person", name: c.name })),
    offers: tiers.map((t) => ({ "@type": "Offer", name: t.tier_name, price: t.price_npr, priceCurrency: "NPR", url: play.booking_url ?? undefined })),
  };

  return (
    <article className="space-y-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="flex flex-col gap-6 sm:flex-row">
        <div className="w-40 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/10 sm:w-56">
          <Poster src={play.poster_url} alt={`${play.title} poster`} />
        </div>
        <div className="flex-1 space-y-4">
          <div>
            <PlayStatusBadge start_date={play.start_date} end_date={play.end_date} status={play.status} />
            <h1 className="mt-2 text-3xl font-bold text-text sm:text-4xl">{play.title}</h1>
            {play.title_ne && <p className="text-lg text-muted">{play.title_ne}</p>}
          </div>

          <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            {[
              ["Venue", play.venue ? `${play.venue.name}, ${play.venue.city}` : "TBA"],
              ["Dates", play.start_date ? `${formatDate(play.start_date)}${play.end_date ? ` – ${formatDate(play.end_date)}` : ""}` : "TBA"],
              ["Show timings", play.show_times ?? "TBA"],
              ["Duration", play.duration_minutes ? `${play.duration_minutes} min` : null],
              ["Language", languageName(play.language)],
              ["Director", play.director],
              ["Playwright", play.playwright],
              ["Theatre group", play.theatre_group],
            ]
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k as string}>
                  <dt className="text-xs uppercase tracking-wide text-muted">{k}</dt>
                  <dd className="text-text">{v}</dd>
                </div>
              ))}
          </dl>

          <div className="flex flex-wrap items-center gap-4">
            <BookButton href={play.booking_url} track={{ kind: "play", id: play.id, title: play.title }} promoCode={(play as { promo_code?: string | null }).promo_code} />
            <Link href={`/contact/?topic=show&about=${encodeURIComponent(play.title)}`} className="text-sm text-primary">Ask Mancha about this →</Link>
            <ShareButton
              title={play.title_ne ? `${play.title} (${play.title_ne})` : play.title}
              lines={[
                play.venue ? `📍 ${play.venue.name}, ${play.venue.city}` : null,
                play.start_date ? `📅 ${formatDate(play.start_date)}${play.end_date ? ` – ${formatDate(play.end_date)}` : ""}` : null,
                play.show_times ? `⏰ ${play.show_times}` : null,
                tiers.length ? `🎟 From ${npr(Math.min(...tiers.map((t) => t.price_npr)))}` : null,
              ]}
            />
            {play.community_rating != null && (
              <span className="text-sm text-muted">
                <span className="font-bold text-primary">★ {play.community_rating.toFixed(1)}/10</span> from{" "}
                {play.community_rating_count} reviews
              </span>
            )}
          </div>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-text">Ticket prices</h2>
        {tiers.length === 0 ? (
          <p className="text-sm text-muted">Pricing not announced yet.</p>
        ) : (
          <div className="overflow-hidden rounded-xl ring-1 ring-white/10">
            <table className="w-full text-left text-sm">
              <thead className="bg-card text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3">Tier</th>
                  <th className="px-4 py-3">Details</th>
                  <th className="px-4 py-3 text-right">Price</th>
                </tr>
              </thead>
              <tbody>
                {tiers.map((t) => (
                  <tr key={t.id} className="border-t border-line">
                    <td className="px-4 py-3 font-semibold text-text">{t.tier_name}</td>
                    <td className="px-4 py-3 text-muted">{t.description ?? ""}</td>
                    <td className="px-4 py-3 text-right font-semibold text-primary">{npr(t.price_npr)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)]">
      {play.synopsis && (
        <section className="pb-story">
          <div className="pb-divider" aria-hidden />
          <h2>The story</h2>
          <p>{play.synopsis}</p>
        </section>
      )}

      {(play.playwright || play.director || play.language || crew.length > 0 || cast.length > 0) && (
        <section className="pb-playbill" aria-label="Playbill">
          <p className="pb-kicker">Playbill</p>
          <h2 className="pb-title">{play.title}</h2>
          {play.theatre_group && <p className="pb-sub">{play.theatre_group}</p>}
          <ul>
            {play.playwright && <PbLine k="Playwright" v={play.playwright} />}
            {play.director && <PbLine k="Director" v={play.director} />}
            {play.language && <PbLine k="Language" v={languageName(play.language) ?? play.language} />}
          </ul>
          {crew.length > 0 && (
            <>
              <h3>Crew</h3>
              <ul>{crew.map((c) => <PbLine key={`${c.name}-${c.role ?? ""}`} k={c.role ?? "Crew"} v={c.name} />)}</ul>
            </>
          )}
          {cast.length > 0 && (
            <>
              <h3>Cast</h3>
              <ul>{cast.map((c) => <PbLine key={`${c.name}-${c.role ?? ""}`} k={c.role || "—"} v={c.name} />)}</ul>
            </>
          )}
        </section>
      )}
      </div>

      <PlayRatingBox play={{ id: play.id, start_date: play.start_date }} />
      <Reviews kind="play" id={play.id} initial={reviews} />
    </article>
  );
}

function PbLine({ k, v }: { k: string; v: string }) {
  return (
    <li className="pb-line">
      <span>{k}</span>
      <i aria-hidden />
      <span>{v}</span>
    </li>
  );
}
