import { supabase } from "./supabase";
import { todayNPT } from "./playStatus";
import type { Book, EventItem, Movie, Play, Review, VenueDetail } from "./types";

// All fetchers degrade to empty results so the static build never fails
// when Supabase is unreachable or env vars are missing.

/** Drafts (is_published=false, set in admin) stay hidden; featured items float to the top. */
export function isFeatured(r: { is_featured?: boolean; featured_until?: string | null }, today = todayNPT()): boolean {
  return !!r.is_featured && (!r.featured_until || r.featured_until >= today);
}
function visible<T extends { is_published?: boolean; is_featured?: boolean; featured_until?: string | null }>(rows: T[]): T[] {
  const live = rows.filter((r) => r.is_published !== false);
  return [...live.filter((r) => isFeatured(r)), ...live.filter((r) => !isFeatured(r))];
}

const MOVIE_FIELDS =
  "id,title,title_ne,original_language,languages,synopsis,genres,certification,runtime_minutes,release_date_np,status,poster_url,backdrop_url,trailer_url,booking_url,box_office_npr,community_rating,community_rating_count,hype_rating,hype_rating_count";

export async function getMovies(limit = 200): Promise<Movie[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("movies")
    .select(`${MOVIE_FIELDS},movie_external_ratings(source,score,max_score,display_value)`)
    .neq("status", "archived")
    .order("release_date_np", { ascending: false, nullsFirst: false })
    .limit(limit);
  if (error) console.warn("getMovies:", error.message);
  return (data as Movie[] | null) ?? [];
}

export async function getMovie(id: string): Promise<Movie | null> {
  if (!supabase) return null;
  const { data } = await supabase
    .from("movies")
    .select(`${MOVIE_FIELDS},movie_external_ratings(source,score,max_score,display_value)`)
    .eq("id", id)
    .maybeSingle();
  return (data as Movie | null) ?? null;
}

const PLAY_FIELDS = "*,venue:venues(id,name,address,city)"; // "*" so new columns (e.g. crew) need no code change

export async function getPlays(): Promise<Play[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("plays")
    .select(`${PLAY_FIELDS},play_ticket_tiers(id,tier_name,price_npr,description,sort_order)`)
    .neq("status", "cancelled")
    // Hide runs that already ended (Kathmandu date); status itself may lag between syncs.
    .or(`end_date.is.null,end_date.gte.${todayNPT()}`)
    .order("start_date", { ascending: true, nullsFirst: false });
  if (error) console.warn("getPlays:", error.message);
  return visible((data as unknown as Play[] | null) ?? []);
}

/** Plays that ended in the last `days` days, newest first — still open for post-show ratings. */
export async function getRecentlyEndedPlays(days = 60): Promise<Play[]> {
  if (!supabase) return [];
  const since = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
  const { data, error } = await supabase
    .from("plays")
    .select(PLAY_FIELDS)
    .neq("status", "cancelled")
    .lt("end_date", todayNPT())
    .gte("end_date", since)
    .order("end_date", { ascending: false });
  if (error) console.warn("getRecentlyEndedPlays:", error.message);
  return visible((data as unknown as Play[] | null) ?? []);
}

export async function getPlay(id: string): Promise<Play | null> {
  if (!supabase) return null;
  const { data } = await supabase
    .from("plays")
    .select(`${PLAY_FIELDS},play_ticket_tiers(id,tier_name,price_npr,description,sort_order)`)
    .eq("id", id)
    .maybeSingle();
  return (data as unknown as Play | null) ?? null;
}

export async function getUpcomingEvents(limit = 1000): Promise<EventItem[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("events")
    .select(
      "*,venue:venues(id,name,address,city)", // "*" so admin flags (is_featured, is_published) flow through
    )
    .neq("status", "cancelled")
    // Still running (ends later) or started within the last day.
    .or(`ends_at.gte.${new Date().toISOString()},starts_at.gte.${new Date(Date.now() - 24 * 3600 * 1000).toISOString()}`)
    .order("starts_at", { ascending: true })
    .limit(limit);
  if (error) console.warn("getUpcomingEvents:", error.message);
  return visible((data as unknown as EventItem[] | null) ?? []);
}

export async function getReviews(kind: "movie" | "play" | "event", id: string): Promise<Review[]> {
  if (!supabase) return [];
  const column = `${kind}_id`;
  const { data } = await supabase
    .from("reviews")
    .select("id,rating,title,body,contains_spoilers,is_pre_release,created_at,profiles(username,display_name)")
    .eq(column, id)
    .order("created_at", { ascending: false })
    .limit(50);
  return (data as unknown as Review[] | null) ?? [];
}

export async function getTheatres(): Promise<VenueDetail[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("venues")
    .select("id,name,name_ne,type,address,city,district,phone,website_url,booking_url,latitude,longitude")
    .eq("type", "theatre")
    .order("city")
    .order("name");
  if (error) console.warn("getTheatres:", error.message);
  return (data as VenueDetail[] | null) ?? [];
}

export async function getBooks(): Promise<Book[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("books")
    .select("id,title,title_ne,author,publisher,language,genres,description,cover_url,price_npr,compare_at_npr,stock,is_featured")
    .eq("is_published", true)
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) console.warn("getBooks:", error.message); // table appears with migration 005
  return (data as Book[] | null) ?? [];
}
