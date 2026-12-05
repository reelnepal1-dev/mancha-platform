"use client";

import { useEffect, useState } from "react";

import { EVENT_CATEGORY_LABEL } from "@/lib/format";
import type { EventItem } from "@/lib/types";

import { CityChips } from "./CityChips";
import { EventCard } from "./EventCard";
import { T } from "./i18n";

// Fallback categories (before migration 004) still show under the right chip by keyword.
const kindOf = (e: EventItem) => {
  if (e.category !== "cultural" && e.category !== "other") return e.category;
  const t = `${e.title} ${e.description ?? ""}`.toLowerCase();
  if (/expo|trade fair|fair\b/.test(t)) return "expo";
  if (/exhibition|gallery|art\b|painting|photograph/.test(t)) return "exhibition";
  if (/literature|lit fest|book/.test(t)) return "literature";
  return e.category;
};

export function EventsBrowser({ events }: { events: EventItem[] }) {
  const [now, setNow] = useState(() => Date.now());
  const [city, setCity] = useState("All");
  const [kind, setKind] = useState("all");
  useEffect(() => {
    setNow(Date.now());
    const saved = localStorage.getItem("mancha.city");
    if (saved) setCity(saved);
  }, []);
  const pickCity = (c: string) => {
    setCity(c);
    localStorage.setItem("mancha.city", c);
  };

  const live = events.filter((e) => Date.parse(e.ends_at ?? e.starts_at) + (e.ends_at ? 0 : 24 * 3600e3) >= now);
  const cities = [...new Set(live.map((e) => e.venue?.city).filter(Boolean) as string[])].sort((a, b) =>
    a === "Kathmandu" ? -1 : b === "Kathmandu" ? 1 : a.localeCompare(b),
  );
  const activeCity = city !== "All" && cities.includes(city) ? city : "All";
  const inCity = live.filter((e) => activeCity === "All" || e.venue?.city === activeCity);
  const kinds = [...new Set(inCity.map(kindOf))];
  const activeKind = kinds.includes(kind) ? kind : "all";
  const list = inCity.filter((e) => activeKind === "all" || kindOf(e) === activeKind);

  return (
    <div className="space-y-4">
      <CityChips cities={cities} value={activeCity} onChange={pickCity} />
      {kinds.length > 1 && (
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {["all", ...kinds].map((k) => (
            <button
              key={k}
              onClick={() => setKind(k)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide ring-1 transition active:scale-95 ${
                activeKind === k ? "bg-brand text-white ring-transparent" : "bg-white/5 text-muted ring-white/10 hover:text-text"
              }`}
            >
              {k === "all" ? <T k="everything" /> : EVENT_CATEGORY_LABEL[k] ? <T k={`cat.${k}`} /> : k}
            </button>
          ))}
        </div>
      )}
      {list.length === 0 ? (
        <p className="glass rounded-2xl p-6 text-sm text-muted"><T k="empty" /></p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((e) => (
            <EventCard key={e.id} event={e} />
          ))}
        </div>
      )}
    </div>
  );
}
