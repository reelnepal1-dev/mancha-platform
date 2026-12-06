// Shared helpers for the "Living Stage" (जीवित मञ्च) preview theme.
import type { EventItem, Play } from "@/lib/types";
import type { Lang } from "@/components/i18n";

/** Prayer-flag colours, one per art form. */
export type ArtForm = "play" | "art" | "lit" | "youth" | "music";
export const FLAG: Record<ArtForm, string> = {
  play: "#C8102E", // sindoor red
  art: "#F2A900", // marigold
  lit: "#1F4E9C", // Himalayan blue
  youth: "#2E8B57", // paddy green
  music: "#EFE6D2", // lokta cream
};

/** Map an event to an art form from its category plus title keywords ("cultural" mixes art and literature). */
export function eventForm(e: { category: string; title: string }): ArtForm | null {
  const t = e.title.toLowerCase();
  if (e.category === "literature" || e.category === "book_fair" || /literat|poet|kavita|kabita|book|reading|lit fest|sahitya/.test(t)) return "lit";
  if (/open mic|youth|slam|student|campus/.test(t) || e.category === "workshop" || e.category === "comedy") return "youth";
  if (e.category === "exhibition" || /\bart\b|arts|exhibit|canvas|paint|galler|draw|photo|mapping|sculpt|installation/.test(t)) return "art";
  if (e.category === "concert" || e.category === "festival" || /music|dance|concert|band|nritya/.test(t)) return "music";
  if (e.category === "cultural") return "art";
  return null; // trade expos & the rest stay out of the Art & Literature strip
}

const NE_DIGITS = "०१२३४५६७८९";
export const neDigits = (s: string) => s.replace(/[0-9]/g, (d) => NE_DIGITS[Number(d)]);
export const num = (n: number | string, lang: Lang) => (lang === "ne" ? neDigits(String(n)) : String(n));

export const price = (n: number, lang: Lang) =>
  lang === "ne" ? `रु ${neDigits(new Intl.NumberFormat("en-IN").format(n))}` : `Rs ${new Intl.NumberFormat("en-IN").format(n)}`;

/** AD date in the chosen language (Nepali month names of the Gregorian calendar; no BS helper exists in the repo yet). */
export function day(iso: string | null | undefined, lang: Lang, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) {
  if (!iso) return "";
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00+05:45` : iso);
  try {
    const s = new Intl.DateTimeFormat(lang === "ne" ? "ne-NP" : "en-GB", { timeZone: "Asia/Kathmandu", ...opts }).format(d);
    return lang === "ne" ? neDigits(s) : s;
  } catch {
    return iso.slice(0, 10);
  }
}

export function dateRange(start: string | null, end: string | null, lang: Lang) {
  if (!start) return "";
  if (!end || end === start) return day(start, lang, { weekday: "short", day: "numeric", month: "short" });
  return `${day(start, lang)} – ${day(end, lang)}`;
}

/** Slim shapes passed to client components (keeps the page payload small). */
export type SlimPlay = {
  id: string;
  title: string;
  title_ne: string | null;
  start_date: string | null;
  end_date: string | null;
  status: string;
  poster_url: string | null;
  venue: string | null;
  city: string | null;
  minPrice: number | null;
  featured: boolean;
  synopsis: string | null;
};

export const slimPlay = (p: Play, featured: boolean): SlimPlay => ({
  id: p.id,
  title: p.title,
  title_ne: p.title_ne,
  start_date: p.start_date,
  end_date: p.end_date,
  status: p.status,
  poster_url: p.poster_url,
  venue: p.venue?.name ?? null,
  city: p.venue?.city ?? null,
  minPrice: p.play_ticket_tiers?.length ? Math.min(...p.play_ticket_tiers.map((t) => t.price_npr)) : null,
  featured,
  synopsis: p.synopsis ? (p.synopsis.length > 180 ? `${p.synopsis.slice(0, 179).trimEnd()}…` : p.synopsis) : null,
});

export type SlimEvent = {
  id: string;
  title: string;
  title_ne: string | null;
  form: ArtForm;
  starts_at: string;
  ends_at: string | null;
  venue: string | null;
  is_free: boolean;
  price_min: number | null;
  url: string | null;
};

export const slimEvent = (e: EventItem, form: ArtForm): SlimEvent => ({
  id: e.id,
  title: e.title,
  title_ne: (e as { title_ne?: string | null }).title_ne ?? null,
  form,
  starts_at: e.starts_at,
  ends_at: e.ends_at,
  venue: e.venue ? `${e.venue.name}, ${e.venue.city}` : null,
  is_free: e.is_free,
  price_min: e.price_min_npr,
  url: e.booking_url,
});

/** Deterministic torn-paper polygon for the bottom edge of a poster (CSS clip-path). */
export const TORN_BOTTOM = (() => {
  const pts: string[] = ["0% 0%", "100% 0%"];
  const n = 26;
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = n; i >= 0; i--) {
    const x = (i / n) * 100;
    const y = 100 - (i % 2 ? 1.2 + rnd() * 2.2 : rnd() * 1.1);
    pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }
  return `polygon(${pts.join(",")})`;
})();
