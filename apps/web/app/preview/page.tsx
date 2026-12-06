import type { Metadata } from "next";

import { PreviewHome } from "@/components/preview/PreviewHome";
import { eventForm, slimEvent, slimPlay, type SlimEvent } from "@/components/preview/lsData";
import { getPlays, getUpcomingEvents, isFeatured } from "@/lib/data";
import { todayNPT } from "@/lib/playStatus";

export const metadata: Metadata = { title: { absolute: "Preview · The Living Stage (जीवित मञ्च) | Mancha" } };

export default async function PreviewHomePage() {
  const [plays, events] = await Promise.all([getPlays(), getUpcomingEvents(120)]);
  const order = { lit: 0, art: 1, youth: 2, music: 3, play: 4 } as const;
  const strip: SlimEvent[] = events
    .map((e) => ({ e, f: eventForm(e) }))
    .filter((x): x is { e: (typeof events)[number]; f: NonNullable<ReturnType<typeof eventForm>> } => x.f !== null)
    .sort((a, b) => (a.f === "music" ? 1 : 0) - (b.f === "music" ? 1 : 0) || a.e.starts_at.localeCompare(b.e.starts_at) || order[a.f] - order[b.f])
    .slice(0, 14)
    .map(({ e, f }) => slimEvent(e, f));
  return <PreviewHome plays={plays.map((p) => slimPlay(p, isFeatured(p)))} events={strip} buildToday={todayNPT()} />;
}
