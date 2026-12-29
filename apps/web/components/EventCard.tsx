import Link from "next/link";

import { EVENT_CATEGORY_LABEL, formatEventWhen, npr } from "@/lib/format";
import type { EventItem } from "@/lib/types";

import { BookButton } from "./BookButton";
import { ShareButton } from "./ShareButton";
import { Poster } from "./Poster";
import { PriceBadge } from "./PriceBadge";
import { L, T } from "./i18n";

export function EventCard({ event }: { event: EventItem }) {
  return (
    <article className="group flex gap-4 overflow-hidden rounded-3xl bg-card p-3 ring-1 ring-white/10 transition duration-300 hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-ticket/10 hover:ring-white/20">
      <div className="w-24 shrink-0 overflow-hidden rounded-2xl sm:w-28">
        <Poster src={event.poster_url} alt={`${event.title} poster`} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 py-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-text/80">
            {EVENT_CATEGORY_LABEL[event.category] ? <T k={`cat.${event.category}`} /> : event.category}
          </span>
          {event.is_featured && <span className="rounded-full bg-brand px-2.5 py-0.5 text-[11px] font-bold text-white"><T k="featured" /></span>}
          <PriceBadge isFree={event.is_free} min={event.price_min_npr} max={event.price_max_npr} />
        </div>
        <h3 className="text-lg font-bold leading-snug text-text"><Link href={`/events/${event.id}/`} className="hover:underline"><L en={event.title} ne={(event as { title_ne?: string | null }).title_ne} /></Link></h3>
        <p className="text-xs font-medium text-primary">{formatEventWhen(event.starts_at, event.ends_at)}</p>
        {event.venue && (
          <p className="text-xs text-muted">
            📍 {event.venue.name}, {event.venue.city}
          </p>
        )}
        {event.description && <p className="line-clamp-2 text-xs text-muted">{event.description}</p>}
        {event.performers.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {event.performers.map((p) => (
              <li key={p} className="rounded-full bg-violet/15 px-2 py-0.5 text-[11px] text-violet-200 ring-1 ring-violet/30">
                {p}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-1.5">
          {event.is_free && !event.booking_url ? (
            <span className="text-xs text-muted"><T k="freeEntry" /></span>
          ) : (
            <BookButton href={event.booking_url} track={{ kind: "event", id: event.id, title: event.title }} promoCode={(event as { promo_code?: string | null }).promo_code} labelKey={event.is_free ? "btn.register" : "btn.getTickets"} className="!px-4 !py-2 !text-xs" />
          )}
          <ShareButton
            className="[&>button]:!px-3 [&>button]:!py-2 [&>button]:!text-xs"
            emoji={event.category === "concert" ? "🎶" : event.category === "exhibition" ? "🎨" : event.category === "literature" || event.category === "book_fair" ? "📚" : "✨"}
            title={event.title}
            path={`/events/${event.id}/`}
            lines={[
              `📅 ${formatEventWhen(event.starts_at, event.ends_at)}`,
              event.venue ? `📍 ${event.venue.name}, ${event.venue.city}` : null,
              event.is_free ? "🆓 Free entry" : event.price_min_npr ? `🎟 From ${npr(event.price_min_npr)}` : null,
            ]}
          />
        </div>
      </div>
    </article>
  );
}
