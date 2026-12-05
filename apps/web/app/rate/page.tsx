import type { Metadata } from "next";

import { T } from "@/components/i18n";
import { RateBrowser } from "@/components/RateBrowser";
import { getPlays, getRecentlyEndedPlays } from "@/lib/data";

export const metadata: Metadata = {
  title: "Rate Plays — Audience Ratings for Nepali Theatre",
  description: "Rate every play running in Nepal. See audience star ratings, what people are excited for, and the top-rated plays.",
  alternates: { canonical: "/rate/" },
};

export default async function RatePage() {
  const [current, ended] = await Promise.all([getPlays(), getRecentlyEndedPlays(60)]);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-bold tracking-tight text-text sm:text-5xl"><T k="rate.title" /></h1>
        <p className="mt-1 text-muted"><T k="rate.sub" /></p>
      </div>
      <RateBrowser current={current} ended={ended} />
    </div>
  );
}
