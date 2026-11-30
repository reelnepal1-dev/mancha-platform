"use client";

import { useEffect, useState } from "react";

import { playTiming, todayNPT } from "@/lib/playStatus";
import type { Play } from "@/lib/types";

import { PlayCard } from "./PlayCard";

export function StageBrowser({ plays }: { plays: Play[] }) {
  const [today, setToday] = useState(() => todayNPT());
  useEffect(() => setToday(todayNPT()), []);

  const withTiming = plays.map((p) => ({ p, t: playTiming(p, today) }));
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

  if (running.length + upcoming.length === 0) {
    return (
      <p className="rounded-xl bg-card p-6 text-sm text-muted ring-1 ring-line">No plays on stage right now. Check back soon.</p>
    );
  }
  return (
    <>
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
