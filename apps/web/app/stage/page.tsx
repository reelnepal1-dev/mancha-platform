import type { Metadata } from "next";
import Link from "next/link";

import { StageBrowser } from "@/components/StageBrowser";
import { getPlays } from "@/lib/data";

export const metadata: Metadata = {
  title: "Live Theatre Plays in Kathmandu & Nepal",
  description:
    "Theatre plays running now and opening soon in Nepal — venues, cast, crew, show timings, days left, NPR ticket prices and booking links.",
  alternates: { canonical: "/stage/" },
};

export default async function StagePage() {
  const plays = await getPlays();
  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold text-text">Stage</h1>
        <p className="mt-1 text-muted">Live theatre across Nepal.</p>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <Link href="/stage/theatres/" className="rounded-full bg-card px-3 py-1.5 text-text ring-1 ring-line hover:ring-primary">
            Theatres by city →
          </Link>
          <Link href="/stage/learn/" className="rounded-full bg-card px-3 py-1.5 text-text ring-1 ring-line hover:ring-primary">
            Learn acting →
          </Link>
        </div>
      </div>
      <StageBrowser plays={plays} />
    </div>
  );
}
