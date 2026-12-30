import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BookButton } from "@/components/BookButton";
import { Poster } from "@/components/Poster";
import { PriceBadge } from "@/components/PriceBadge";
import { ShareButton } from "@/components/ShareButton";
import { getUpcomingEvents } from "@/lib/data";
import { EVENT_CATEGORY_LABEL, formatEventWhen, npr, truncate } from "@/lib/format";
import type { EventItem } from "@/lib/types";

export const dynamicParams = false;
const PLACEHOLDER = "_";

let cache: Promise<EventItem[]> | null = null;
const allEvents = () => (cache ??= getUpcomingEvents());
const getEvent = async (id: string) => (id === PLACEHOLDER ? null : (await allEvents()).find((e) => e.id === id) ?? null);

const emojiFor = (c: string) =>
  c === "concert" ? "🎶" : c === "exhibition" ? "🎨" : c === "literature" || c === "book_fair" ? "📚" : c === "festival" ? "🎉" : "✨";

export async function generateStaticParams() {
  const events = await allEvents();
  return events.length ? events.map((e) => ({ id: e.id })) : [{ id: PLACEHOLDER }];
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const e = await getEvent(id);
  if (!e) return { title: "Event not found", robots: { index: false } };
  const where = e.venue ? ` at ${e.venue.name}, ${e.venue.city}` : "";
  const title = `${e.title}${where} | ${formatEventWhen(e.starts_at, e.ends_at)}`;
  const description = truncate(e.description) || `${e.title}${where}: date, time and tickets.`;
  return {
    title,
    description,
    alternates: { canonical: `/events/${e.id}/` },
    openGraph: { title, description, images: e.poster_url ? [{ url: e.poster_url }] : undefined },
  };
}

export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const e = await getEvent(id);
  if (!e) notFound();

  const when = formatEventWhen(e.starts_at, e.ends_at);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: e.title,
    startDate: e.starts_at,
    endDate: e.ends_at ?? undefined,
    description: e.description ?? undefined,
    image: e.poster_url ?? undefined,
    location: e.venue ? { "@type": "Place", name: e.venue.name, address: e.venue.city } : undefined,
    offers: e.is_free
      ? { "@type": "Offer", price: 0, priceCurrency: "NPR" }
      : e.price_min_npr
        ? { "@type": "Offer", price: e.price_min_npr, priceCurrency: "NPR", url: e.booking_url ?? undefined }
        : undefined,
  };

  return (
    <article className="space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Link href="/events/" className="text-sm text-muted hover:text-text">← All events</Link>

      <div className="flex flex-col gap-6 sm:flex-row">
        <div className="w-40 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/10 sm:w-56">
          <Poster src={e.poster_url} alt={`${e.title} poster`} />
        </div>
        <div className="flex-1 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-text/80">
              {EVENT_CATEGORY_LABEL[e.category] ?? e.category}
            </span>
            <PriceBadge isFree={e.is_free} min={e.price_min_npr} max={e.price_max_npr} />
          </div>
          <h1 className="text-3xl font-bold text-text sm:text-4xl">{e.title}</h1>

          <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            {[
              ["When", when],
              ["Where", e.venue ? `${e.venue.name}, ${e.venue.city}` : "TBA"],
              ["Organizer", e.organizer],
              ["Entry", e.is_free ? "Free" : e.price_min_npr ? `From ${npr(e.price_min_npr)}` : "Price not announced"],
            ]
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k as string}>
                  <dt className="text-xs uppercase tracking-wide text-muted">{k}</dt>
                  <dd className="text-text">{v}</dd>
                </div>
              ))}
          </dl>

          <div className="flex flex-wrap items-center gap-3">
            {(e.booking_url || !e.is_free) && <BookButton href={e.booking_url} track={{ kind: "event", id: e.id, title: e.title }} promoCode={(e as { promo_code?: string | null }).promo_code} labelKey={e.is_free ? "btn.register" : "btn.getTickets"} />}
            <Link href={`/contact/?topic=show&about=${encodeURIComponent(e.title)}`} className="text-sm text-primary">Ask Mancha about this →</Link>
            <ShareButton
              emoji={emojiFor(e.category)}
              title={e.title}
              lines={[
                `📅 ${when}`,
                e.venue ? `📍 ${e.venue.name}, ${e.venue.city}` : null,
                e.is_free ? "🆓 Free entry" : e.price_min_npr ? `🎟 From ${npr(e.price_min_npr)}` : null,
              ]}
            />
          </div>
        </div>
      </div>

      {e.description && (
        <section className="space-y-2">
          <h2 className="text-2xl font-bold text-text">About</h2>
          <p className="max-w-prose leading-relaxed text-text/90">{e.description}</p>
        </section>
      )}

      {e.performers.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-2xl font-bold text-text">Line-up</h2>
          <ul className="flex flex-wrap gap-2">
            {e.performers.map((p) => (
              <li key={p} className="rounded-full bg-violet/15 px-3 py-1 text-sm text-violet-200 ring-1 ring-violet/30">{p}</li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
