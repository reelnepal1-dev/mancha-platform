"use client";

import { useEffect, useState } from "react";

import { EventCard } from "@/components/EventCard";
import type { EventItem } from "@/lib/types";

const npDay = (t: number) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(new Date(t));
const DAY = 24 * 3600 * 1000;

/** End time: ends_at, else 4 h after start (whole day for midnight starts), same rule as the sync. */
const endOf = (e: EventItem) => {
  if (e.ends_at) return Date.parse(e.ends_at);
  const s = Date.parse(e.starts_at);
  const hm = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kathmandu", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(s));
  return s + (hm === "00:00" ? DAY - 60000 : 4 * 3600 * 1000);
};

/**
 * Picks the Home "Coming up" list in the browser, so it is right on the day even though the page was built earlier:
 * ended events are dropped, today's shows come first, then upcoming dated shows, then long-running exhibitions.
 */
export function pickComingUp(events: EventItem[], now: number, n = 6): EventItem[] {
  const today = npDay(now);
  const rank = (e: EventItem) => {
    const s = Date.parse(e.starts_at);
    const long = endOf(e) - s > DAY;
    if (npDay(s) === today && !long) return 0; // happening today
    if (!long) return 1; // dated upcoming show
    return 2; // exhibitions / multi-day runs
  };
  return events
    .filter((e) => endOf(e) > now)
    .map((e) => ({ e, r: rank(e), s: Date.parse(e.starts_at) }))
    .sort((a, b) => a.r - b.r || a.s - b.s)
    .slice(0, n)
    .map((x) => x.e);
}

export function ComingUp({ events, builtAt }: { events: EventItem[]; builtAt: number }) {
  const [now, setNow] = useState(builtAt);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 10 * 60 * 1000);
    return () => clearInterval(t);
  }, []);
  const list = pickComingUp(events, now);
  if (!list.length) return <p className="text-sm text-muted">Nothing listed for the next few days yet.</p>;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {list.map((e) => (
        <EventCard key={e.id} event={e} />
      ))}
    </div>
  );
}
