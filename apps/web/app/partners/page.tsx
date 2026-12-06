import type { Metadata } from "next";
import Link from "next/link";

import { L, T } from "@/components/i18n";
import { PARTNER_EMOJI } from "@/components/PartnersStrip";
import { getPartners, PARTNER_TYPES } from "@/lib/partners";

export const metadata: Metadata = {
  title: "Partners — Cafés, Bookstores & Community Spaces with Mancha",
  description:
    "Cafés, bookstores, community spaces and theatre groups in Nepal that partner with Mancha. Become a partner: free event listings, a featured spot and a QR stand at your counter.",
  alternates: { canonical: "/partners/" },
};

const MAIL = "mailto:reelnepal1@gmail.com?subject=Mancha%20partner";

export default function PartnersPage() {
  const partners = getPartners();
  const groups = PARTNER_TYPES.map((type) => ({ type, items: partners.filter((p) => p.type === type) })).filter((g) => g.items.length);
  const perks = [
    { emoji: "🎟️", k: "partners.perk1", tone: "from-violet/35" },
    { emoji: "★", k: "partners.perk2", tone: "from-ticket/30" },
    { emoji: "▦", k: "partners.perk3", tone: "from-primary/25" },
  ];

  return (
    <div className="space-y-12">
      <div className="animate-rise space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary"><T k="partners.kicker" /></p>
        <h1 className="text-4xl font-bold tracking-tighter text-text sm:text-5xl"><T k="partners.title" /></h1>
        <p className="max-w-2xl text-muted"><T k="partners.sub" /></p>
      </div>

      {groups.length === 0 && <p className="glass rounded-2xl p-6 text-sm text-muted"><T k="partners.empty" /></p>}

      {groups.map((g) => (
        <section key={g.type} className="space-y-3">
          <h2 className="text-2xl font-bold text-text">
            {PARTNER_EMOJI[g.type]} <T k={`partners.type.${g.type}`} />
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.map((p) => (
              <Link key={p.slug} href={`/partners/${p.slug}/`} className="group overflow-hidden rounded-2xl bg-card ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:ring-white/25">
                {p.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image_url} alt="" className="aspect-[16/9] w-full object-cover" loading="lazy" />
                ) : (
                  <div className="flex aspect-[16/9] items-center justify-center bg-gradient-to-br from-violet/30 via-ticket/15 to-sunset/10 text-5xl">{PARTNER_EMOJI[p.type]}</div>
                )}
                <div className="space-y-1 p-4">
                  <h3 className="font-semibold text-text group-hover:text-primary"><L en={p.name} ne={p.name_ne} /></h3>
                  {p.area && <p className="text-xs text-muted">📍 {p.area}</p>}
                  {(p.blurb || p.blurb_ne) && (
                    <p className="line-clamp-2 text-sm text-muted">
                      <L en={p.blurb ?? p.blurb_ne ?? ""} ne={p.blurb_ne} />
                    </p>
                  )}
                  <p className="pt-1 text-sm font-semibold text-primary"><T k="partners.view" /></p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ))}

      <section id="become" className="relative overflow-hidden rounded-[2rem] p-6 ring-1 ring-white/10 sm:p-10">
        <div className="absolute inset-0 bg-gradient-to-br from-violet/35 via-ticket/15 to-sunset/10" />
        <div className="relative space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary"><T k="partners.becomeKicker" /></p>
            <h2 className="text-2xl font-bold sm:text-3xl"><T k="partners.becomeTitle" /></h2>
            <p className="max-w-2xl text-muted"><T k="partners.becomeSub" /></p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {perks.map((x) => (
              <div key={x.k} className={`rounded-2xl bg-gradient-to-br ${x.tone} to-transparent p-4 ring-1 ring-white/10`}>
                <span className="block text-2xl">{x.emoji}</span>
                <p className="mt-3 font-display font-bold text-text"><T k={x.k} /></p>
                <p className="mt-1 text-sm text-muted"><T k={`${x.k}Sub`} /></p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/submit/" className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-bg transition hover:scale-105">
              + <T k="partners.ctaList" />
            </Link>
            <a href={MAIL} className="glass rounded-full px-5 py-2.5 text-sm font-semibold text-text transition hover:bg-white/10">
              ✉ <T k="partners.ctaEmail" /> · reelnepal1@gmail.com
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
