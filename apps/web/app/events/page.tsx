import type { Metadata } from "next";

import Link from "next/link";

import { EventsBrowser } from "@/components/EventsBrowser";
import { getUpcomingEvents } from "@/lib/data";

export const metadata: Metadata = {
  title: "Concerts, Exhibitions, Expos & Festivals in Nepal",
  description:
    "Concerts, art exhibitions, expos, literature festivals and more in Kathmandu, Pokhara and across Nepal — dates, NPR prices and ticket links.",
  alternates: { canonical: "/events/" },
};

export default async function EventsPage() {
  const events = await getUpcomingEvents();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: events.slice(0, 30).map((e, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Event",
        name: e.title,
        startDate: e.starts_at,
        endDate: e.ends_at ?? undefined,
        image: e.poster_url ?? undefined,
        isAccessibleForFree: e.is_free,
        location: e.venue ? { "@type": "Place", name: e.venue.name, address: e.venue.city } : undefined,
        performer: e.performers.map((p) => ({ "@type": "PerformingGroup", name: p })),
        offers:
          !e.is_free && e.price_min_npr != null
            ? { "@type": "Offer", price: e.price_min_npr, priceCurrency: "NPR", url: e.booking_url ?? undefined }
            : undefined,
      },
    })),
  };

  return (
    <div className="space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div>
        <h1 className="text-3xl font-bold text-text">Events</h1>
        <p className="mt-1 text-muted">Concerts, exhibitions, expos and festivals across Nepal.</p>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <Link href="/events/galleries/" className="rounded-full bg-card px-3 py-1.5 text-text ring-1 ring-line hover:ring-primary">
            Art galleries & museums →
          </Link>
        </div>
      </div>
      <EventsBrowser events={events} />
    </div>
  );
}
