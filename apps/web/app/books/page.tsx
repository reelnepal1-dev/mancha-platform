import type { Metadata } from "next";
import Link from "next/link";

import { L, T } from "@/components/i18n";
import { Poster } from "@/components/Poster";
import { getBooks } from "@/lib/data";
import { npr } from "@/lib/format";

export const metadata: Metadata = {
  title: "Books — Play Scripts & Nepali Literature",
  description: "Nepali play scripts, poetry, novels and books on theatre, art and film — prices in NPR, delivered across Nepal.",
  alternates: { canonical: "/books/" },
};

export default async function BooksPage() {
  const books = await getBooks();
  return (
    <div className="space-y-8">
      <div className="animate-rise">
        <h1 className="text-4xl font-bold tracking-tight text-text sm:text-5xl"><T k="books.title" /></h1>
        <p className="mt-1 text-muted"><T k="books.sub" /></p>
      </div>

      {books.length === 0 ? (
        <section className="relative overflow-hidden rounded-[2rem] p-8 ring-1 ring-white/10 sm:p-12">
          <div className="absolute inset-0 bg-gradient-to-br from-violet/30 via-ticket/10 to-transparent" />
          <div className="relative max-w-xl space-y-4">
            <span className="text-5xl">📚</span>
            <h2 className="text-3xl font-bold sm:text-4xl"><T k="books.soonTitle" /></h2>
            <p className="text-muted"><T k="books.soonSub" /></p>
            <Link href="/submit/?type=book" className="inline-block rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-ticket/30">
              <T k="books.listBook" /> →
            </Link>
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {books.map((b) => (
            <article key={b.id} className="group overflow-hidden rounded-3xl bg-card ring-1 ring-white/10 transition hover:-translate-y-1 hover:ring-white/25">
              <div className="relative overflow-hidden">
                <Poster src={b.cover_url} alt={`${b.title} cover`} />
                {b.is_featured && <span className="absolute left-2.5 top-2.5 rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold text-white"><T k="featured" /></span>}
              </div>
              <div className="space-y-1 p-3">
                <h3 className="line-clamp-2 text-sm font-bold leading-snug"><L en={b.title} ne={b.title_ne} /></h3>
                {b.author && <p className="line-clamp-1 text-xs text-muted">{b.author}</p>}
                <p className="flex items-baseline gap-2 pt-1">
                  {b.price_npr != null && <span className="font-bold text-primary">{npr(b.price_npr)}</span>}
                  {b.compare_at_npr != null && b.price_npr != null && b.compare_at_npr > b.price_npr && (
                    <span className="text-xs text-muted line-through">{npr(b.compare_at_npr)}</span>
                  )}
                </p>
                <span className="mt-1 inline-block rounded-full bg-white/5 px-3 py-1 text-[11px] font-semibold text-muted ring-1 ring-white/10">
                  {b.stock > 0 ? <T k="books.order" /> : <T k="books.out" />}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
