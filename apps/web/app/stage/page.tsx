import type { Metadata } from "next";
import Link from "next/link";

import { StageBrowser } from "@/components/StageBrowser";
import { getPlays } from "@/lib/data";
import { T } from "@/components/i18n";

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
        <h1 className="text-4xl font-bold tracking-tight text-text sm:text-5xl"><T k="stage.title" /></h1>
        <p className="mt-1 text-muted"><T k="stage.sub" /></p>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <Link href="/rate/" className="rounded-full bg-primary px-4 py-2 font-semibold text-bg transition hover:brightness-110">
            <T k="stage.rate" />
          </Link>
          <Link href="/stage/theatres/" className="glass rounded-full px-4 py-2 font-medium text-text transition hover:bg-white/10">
            <T k="stage.theatres" />
          </Link>
          <Link href="/stage/learn/" className="glass rounded-full px-4 py-2 font-medium text-text transition hover:bg-white/10">
            <T k="stage.learn" />
          </Link>
        </div>
      </div>
      <StageBrowser plays={plays} />
    </div>
  );
}
