"use client";

import { useEffect, useState } from "react";

import { playTiming, todayNPT } from "@/lib/playStatus";
import type { Play } from "@/lib/types";

import { CityChips } from "./CityChips";
import { PlayCard } from "./PlayCard";

export function StageBrowser({ plays }: { plays: Play[] }) {
  const [today, setToday] = useState(() => todayNPT());
  const [city, setCity] = useState("All");
  useEffect(() => {
    setToday(todayNPT());
    const saved = localStorage.getItem("mancha.city");
    if (saved) setCity(saved);
  }, []);
  const pickCity = (c: string) => {
    setCity(c);
    localStorage.setItem("mancha.city", c);
  };

  const live = plays.map((p) => ({ p, t: playTiming(p, today) })).filter((x) => x.t.phase === "running" || x.t.phase === "upcoming");
  const cities = [...new Set(live.map((x) => x.p.venue?.city).filter(Boolean) as string[])].sort((a, b) =>
    a === "Kathmandu" ? -1 : b === "Kathmandu" ? 1 : a.localeCompare(b),
  );
  const activeCity = city !== "All" && cities.includes(city) ? city : "All";
  const withTiming = live.filter((x) => activeCity === "All" || x.p.venue?.city === activeCity);
  const running = withTiming
    .filter((x) => x.t.phase === "running")
    .sort((a, b) => (a.t.daysToClose ?? 1e9) - (b.t.daysToClose ?? 1e9));
  const upcoming = withTiming
    .filter((x) => x.t.phase === "upcoming")
    .sort((a, b) => (a.t.daysToOpen ?? 1e9) - (b.t.daysToOpen ?? 1e9));

  const grid = (list: typeof withTiming) => (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {list.map(({ p }) => (
        <PlayCard key={p.id} play={p} />
      ))}
    </div>
  );

  return (
    <>
      <CityChips cities={cities} value={activeCity} onChange={pickCity} />
      {running.length + upcoming.length === 0 && (
        <p className="rounded-xl bg-card p-6 text-sm text-muted ring-1 ring-line">No plays on stage right now. Check back soon.</p>
      )}
      {running.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-text">Now Showing</h2>
          {grid(running)}
        </section>
      )}
      {upcoming.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-text">Opening Soon</h2>
          {grid(upcoming)}
        </section>
      )}
    </>
  );
}
