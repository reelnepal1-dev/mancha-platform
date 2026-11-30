import type { Metadata } from "next";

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
      </div>
      <StageBrowser plays={plays} />
    </div>
  );
}
