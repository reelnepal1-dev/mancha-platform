import { EVENT_CATEGORY_LABEL, formatEventWhen } from "@/lib/format";
import type { EventItem } from "@/lib/types";

import { BookButton } from "./BookButton";
import { Poster } from "./Poster";
import { PriceBadge } from "./PriceBadge";

export function EventCard({ event }: { event: EventItem }) {
  return (
    <article className="group flex gap-4 overflow-hidden rounded-3xl bg-card p-3 ring-1 ring-white/10 transition duration-300 hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-ticket/10 hover:ring-white/20">
      <div className="w-24 shrink-0 overflow-hidden rounded-2xl sm:w-28">
        <Poster src={event.poster_url} alt={`${event.title} poster`} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 py-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-text/80">
            {EVENT_CATEGORY_LABEL[event.category] ?? event.category}
          </span>
          <PriceBadge isFree={event.is_free} min={event.price_min_npr} max={event.price_max_npr} />
        </div>
        <h3 className="text-lg font-bold leading-snug text-text">{event.title}</h3>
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
        <div className="mt-auto pt-1.5">
          {event.is_free && !event.booking_url ? (
            <span className="text-xs text-muted">Free entry · just show up ✌️</span>
          ) : (
            <BookButton href={event.booking_url} label={event.is_free ? "Register" : "Get Tickets"} className="!px-4 !py-2 !text-xs" />
          )}
        </div>
      </div>
    </article>
  );
}
