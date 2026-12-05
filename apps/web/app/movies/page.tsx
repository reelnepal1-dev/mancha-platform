import type { Metadata } from "next";

import { MovieBrowser } from "@/components/MovieBrowser";
import Link from "next/link";

import { getMovies } from "@/lib/data";
import { SHOW_MOVIES } from "@/lib/features";

export const metadata: Metadata = {
  title: "Movies in Nepal — Now Showing, Pre-Booking & Upcoming",
  description:
    "Nepali, Hindi and English movies in Nepal cinemas: now showing, pre-booking and upcoming releases with IMDb, Rotten Tomatoes and Mancha ratings.",
  alternates: { canonical: "/movies/" },
  robots: SHOW_MOVIES ? undefined : { index: false },
};

export default async function MoviesPage() {
  if (!SHOW_MOVIES)
    return (
      <div className="space-y-4 rounded-2xl bg-card p-8 text-center ring-1 ring-white/10">
        <h1 className="text-2xl font-bold text-text">Movies are taking a break</h1>
        <p className="text-muted">We&apos;re fixing Nepal showtimes. Meanwhile, see what&apos;s on stage.</p>
        <div className="flex justify-center gap-3 text-sm">
          <Link href="/stage/" className="rounded-full bg-primary px-4 py-2 font-semibold text-bg">Stage</Link>
          <Link href="/events/" className="rounded-full bg-bg px-4 py-2 text-text ring-1 ring-white/10">Events</Link>
        </div>
      </div>
    );
  const movies = await getMovies();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-bold tracking-tight text-text sm:text-5xl">Movies</h1>
        <p className="mt-1 text-muted">Now Showing, Pre-Booking and Upcoming across Nepal.</p>
      </div>
      <MovieBrowser movies={movies} />
    </div>
  );
}
