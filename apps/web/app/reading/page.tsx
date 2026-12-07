import type { Metadata } from "next";
import Link from "next/link";

import { T } from "@/components/i18n";

export const metadata: Metadata = {
  title: "Reading Spots — Book Cafés & Reading Rooms in Nepal",
  description: "Book cafés and reading rooms in Kathmandu and across Nepal with real shelves and quiet corners. Reserve a table to read.",
  alternates: { canonical: "/reading/" },
};

export default function ReadingPage() {
  return (
    <div className="space-y-8">
      <div className="animate-rise">
        <h1 className="text-4xl font-bold tracking-tight text-text sm:text-5xl"><T k="reading.title" /></h1>
        <p className="mt-1 text-muted"><T k="reading.sub" /></p>
        <p className="mt-2 text-sm font-semibold text-primary"><T k="reading.rule" /></p>
      </div>
      <section className="relative overflow-hidden rounded-[2rem] p-8 ring-1 ring-white/10 sm:p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-sunset/25 via-ticket/10 to-transparent" />
        <div className="relative max-w-xl space-y-4">
          <span className="text-5xl">☕📖</span>
          <h2 className="text-3xl font-bold sm:text-4xl"><T k="reading.soonTitle" /></h2>
          <p className="text-muted"><T k="reading.soonSub" /></p>
          <Link href="/submit/?type=place" className="inline-block rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-ticket/30">
            <T k="reading.cta" /> →
          </Link>
        </div>
      </section>
    </div>
  );
}
