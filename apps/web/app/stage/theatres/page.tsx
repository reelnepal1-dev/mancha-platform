import type { Metadata } from "next";
import Link from "next/link";

import { PlayStatusBadge } from "@/components/PlayStatusBadge";
import { getPlays, getTheatres } from "@/lib/data";

export const metadata: Metadata = {
  title: "Theatres in Nepal by City — Kathmandu, Pokhara, Biratnagar & more",
  description:
    "Every active drama theatre in Nepal, grouped by city, with address, contact and what's on stage now.",
  alternates: { canonical: "/stage/theatres/" },
};

const mapUrl = (name: string, address: string | null, city: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([name, address, city, "Nepal"].filter(Boolean).join(", "))}`;

export default async function TheatresPage() {
  const [theatres, plays] = await Promise.all([getTheatres(), getPlays()]);
  const byCity = new Map<string, typeof theatres>();
  for (const t of theatres) byCity.set(t.city, [...(byCity.get(t.city) ?? []), t]);
  const cities = [...byCity.keys()].sort((a, b) => (a === "Kathmandu" ? -1 : b === "Kathmandu" ? 1 : a.localeCompare(b)));

  return (
    <div className="space-y-10">
      <div>
        <Link href="/stage/" className="text-sm text-primary">← Stage</Link>
        <h1 className="mt-2 text-3xl font-bold text-text">Theatres by city</h1>
        <p className="mt-1 text-muted">{theatres.length} theatres across {cities.length} cities.</p>
      </div>
      {cities.map((city) => (
        <section key={city} className="space-y-3">
          <h2 className="text-2xl font-bold text-text">{city}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {byCity.get(city)!.map((t) => {
              const on = plays.filter((p) => p.venue?.id === t.id);
              return (
                <div key={t.id} className="space-y-2 rounded-2xl bg-card p-4 ring-1 ring-white/10">
                  <div>
                    <h3 className="font-semibold text-text">{t.name}</h3>
                    {t.name_ne && <p className="text-sm text-muted">{t.name_ne}</p>}
                    <p className="text-sm text-muted">{[t.address, t.district].filter(Boolean).join(", ")}</p>
                  </div>
                  {on.length > 0 ? (
                    <ul className="space-y-1">
                      {on.map((p) => (
                        <li key={p.id} className="flex items-center justify-between gap-2 text-sm">
                          <Link href={`/stage/${p.id}/`} className="font-medium text-text hover:text-primary">{p.title}</Link>
                          <PlayStatusBadge start_date={p.start_date} end_date={p.end_date} status={p.status} />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-muted">Nothing listed right now.</p>
                  )}
                  <div className="flex flex-wrap gap-3 pt-1 text-xs">
                    <a href={mapUrl(t.name, t.address, t.city)} target="_blank" rel="noopener" className="text-primary">Map</a>
                    {t.phone && <a href={`tel:${t.phone.replace(/\s/g, "")}`} className="text-primary">{t.phone}</a>}
                    {t.website_url && <a href={t.website_url} target="_blank" rel="noopener" className="text-primary">Website</a>}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
