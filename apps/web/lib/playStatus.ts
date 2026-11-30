// Date-driven play status, computed in Asia/Kathmandu so it stays correct
// between static builds (the browser re-computes it on every visit).

export type PlayPhase = "upcoming" | "running" | "ended" | "cancelled";

export type PlayTiming = {
  phase: PlayPhase;
  label: string; // e.g. "Closing in 5 days", "Opens in 3 days", "Closed"
  daysToClose: number | null;
  daysToOpen: number | null;
};

/** Today's date in Kathmandu as YYYY-MM-DD. */
export function todayNPT(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(now);
}

const dayNum = (iso: string) => Math.round(Date.parse(`${iso.slice(0, 10)}T00:00:00Z`) / 86_400_000);
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

export function playTiming(
  play: { start_date: string | null; end_date: string | null; status?: string },
  today = todayNPT(),
): PlayTiming {
  if (play.status === "cancelled") return { phase: "cancelled", label: "Cancelled", daysToClose: null, daysToOpen: null };
  const t = dayNum(today);
  const s = play.start_date ? dayNum(play.start_date) : null;
  const e = play.end_date ? dayNum(play.end_date) : null;

  if (e != null && t > e) return { phase: "ended", label: "Closed", daysToClose: null, daysToOpen: null };
  if (s != null && t < s) {
    const d = s - t;
    return { phase: "upcoming", label: d === 1 ? "Opens tomorrow" : `Opens in ${plural(d, "day")}`, daysToClose: null, daysToOpen: d };
  }
  if (s == null) return { phase: "upcoming", label: "Dates TBA", daysToClose: null, daysToOpen: null };
  if (e == null) return { phase: "running", label: "Now showing", daysToClose: null, daysToOpen: null };
  const d = e - t;
  const label = d === 0 ? "Last show today" : d === 1 ? "Closes tomorrow" : d <= 7 ? `Closing in ${plural(d, "day")}` : `Now showing · ${plural(d, "day")} left`;
  return { phase: "running", label, daysToClose: d, daysToOpen: null };
}
