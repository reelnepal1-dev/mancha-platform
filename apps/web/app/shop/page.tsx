import type { Metadata } from "next";
import Link from "next/link";

import { T } from "@/components/i18n";

export const metadata: Metadata = {
  title: "Shop — Reading Lamps, Quote T-shirts & Art Supplies",
  description: "Reading lamps, book lights, bookmarks, quote T-shirts, sketchbooks, pencils, brushes and paints from makers in Nepal.",
  alternates: { canonical: "/shop/" },
};

const CATS: [string, string][] = [
  ["shop.c.lamps", "💡"], ["shop.c.marks", "🔖"], ["shop.c.tees", "👕"], ["shop.c.journals", "📓"],
  ["shop.c.sketch", "✏️"], ["shop.c.pencils", "🖋"], ["shop.c.paint", "🎨"], ["shop.c.posters", "🎭"],
];

export default function ShopPage() {
  return (
    <div className="space-y-8">
      <div className="animate-rise">
        <h1 className="text-4xl font-bold tracking-tight text-text sm:text-5xl"><T k="shop.title" /></h1>
        <p className="mt-1 text-muted"><T k="shop.sub" /></p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {CATS.map(([k, e]) => (
          <div key={k} className="rounded-3xl bg-card p-5 ring-1 ring-white/10">
            <span className="text-3xl">{e}</span>
            <p className="mt-3 text-sm font-bold leading-snug text-text"><T k={k} /></p>
          </div>
        ))}
      </div>
      <section className="relative overflow-hidden rounded-[2rem] p-8 ring-1 ring-white/10 sm:p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-violet/30 via-ticket/10 to-transparent" />
        <div className="relative max-w-xl space-y-4">
          <h2 className="text-3xl font-bold sm:text-4xl"><T k="shop.soonTitle" /></h2>
          <p className="text-muted"><T k="shop.soonSub" /></p>
          <Link href="/submit/?type=product" className="inline-block rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-ticket/30">
            <T k="shop.cta" /> →
          </Link>
        </div>
      </section>
    </div>
  );
}
