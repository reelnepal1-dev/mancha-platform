import type { Metadata } from "next";
import Link from "next/link";

import data from "@/data/galleries.json";

export const metadata: Metadata = {
  title: "Art Galleries & Museums in Kathmandu and Lalitpur",
  description: "Art galleries and museums in Nepal with addresses, opening hours and websites.",
  alternates: { canonical: "/events/galleries/" },
};

type Gallery = { name: string; address?: string; city: string; website?: string; hours?: string };

const mapUrl = (g: Gallery) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([g.name, g.address, g.city, "Nepal"].filter(Boolean).join(", "))}`;

export default function GalleriesPage() {
  const galleries = (data as { galleries: Gallery[] }).galleries;
  const cities = [...new Set(galleries.map((g) => g.city))];
  return (
    <div className="space-y-10">
      <div>
        <Link href="/events/" className="text-sm text-primary">← Events</Link>
        <h1 className="mt-2 text-3xl font-bold text-text">Art galleries & museums</h1>
        <p className="mt-1 text-muted">Current exhibitions are listed under Events.</p>
      </div>
      {cities.map((city) => (
        <section key={city} className="space-y-3">
          <h2 className="text-2xl font-bold text-text">{city}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {galleries.filter((g) => g.city === city).map((g) => (
              <div key={g.name} className="space-y-1 rounded-2xl bg-card p-4 ring-1 ring-white/10">
                <h3 className="font-semibold text-text">{g.name}</h3>
                {g.address && <p className="text-sm text-muted">{g.address}</p>}
                {g.hours && <p className="text-sm text-text">{g.hours}</p>}
                <div className="flex gap-3 pt-1 text-xs">
                  <a href={mapUrl(g)} target="_blank" rel="noopener" className="text-primary">Map</a>
                  {g.website && <a href={g.website} target="_blank" rel="noopener" className="text-primary">Website</a>}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
