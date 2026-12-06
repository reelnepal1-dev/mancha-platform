import Link from "next/link";

import type { Partner } from "@/lib/partners";

import { L, T } from "./i18n";

const EMOJI: Record<Partner["type"], string> = { cafe: "☕", bookstore: "📚", community: "🤝", theatre_group: "🎭" };

/** Homepage "Our partners" strip; renders nothing when there are no active partners. */
export function PartnersStrip({ partners }: { partners: Partner[] }) {
  if (!partners.length) return null;
  return (
    <section className="animate-rise space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary"><T k="partners.stripSub" /></p>
          <h2 className="text-2xl font-bold text-text sm:text-3xl"><T k="partners.strip" /></h2>
        </div>
        <Link href="/partners/" className="glass shrink-0 rounded-full px-3.5 py-1.5 text-sm text-text transition hover:bg-white/10">
          <T k="btn.seeAll" />
        </Link>
      </div>
      <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
        {partners.map((p) => (
          <Link
            key={p.slug}
            href={`/partners/${p.slug}/`}
            className="group flex w-60 shrink-0 items-center gap-3 rounded-2xl bg-card p-3 ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:ring-white/25"
          >
            {p.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.image_url} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" loading="lazy" />
            ) : (
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/5 text-2xl">{EMOJI[p.type]}</span>
            )}
            <span className="min-w-0">
              <span className="block truncate font-semibold text-text group-hover:text-primary"><L en={p.name} ne={p.name_ne} /></span>
              <span className="block truncate text-xs text-muted">
                <T k={`partners.one.${p.type}`} />
                {p.area ? ` · ${p.area}` : ""}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export { EMOJI as PARTNER_EMOJI };
