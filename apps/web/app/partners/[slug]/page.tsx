import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { L, T } from "@/components/i18n";
import { PARTNER_EMOJI } from "@/components/PartnersStrip";
import { PlayStatusBadge } from "@/components/PlayStatusBadge";
import { getPlays, getUpcomingEvents } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { getPartner, getPartners, PARTNER_PLACEHOLDER, partnerListings, partnerMapUrl } from "@/lib/partners";

export const dynamicParams = false;

export function generateStaticParams() {
  const partners = getPartners();
  return partners.length ? partners.map((p) => ({ slug: p.slug })) : [{ slug: PARTNER_PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/partners/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getPartner(slug);
  if (!p) return { title: "Partner not found", robots: { index: false } };
  const title = `${p.name}${p.area ? `, ${p.area}` : ""} — Mancha Partner`;
  const description = p.blurb ?? `${p.name} is a Mancha partner: find what's on stage in Nepal this week.`;
  return {
    title,
    description,
    alternates: { canonical: `/partners/${p.slug}/` },
    openGraph: { title, description, images: p.image_url ? [{ url: p.image_url }] : undefined },
  };
}

export default async function PartnerPage({ params }: PageProps<"/partners/[slug]">) {
  const { slug } = await params;
  const p = getPartner(slug);
  if (!p) notFound();

  const [plays, events] = await Promise.all([getPlays(), getUpcomingEvents()]);
  const on = partnerListings(p, plays, events);
  const socials = [
    { href: p.website_url, label: <T k="partners.website" /> },
    { href: p.instagram_url, label: "Instagram" },
    { href: p.facebook_url, label: "Facebook" },
  ].filter((s) => s.href);

  return (
    <article className="space-y-10">
      <Link href="/partners/" className="text-sm text-primary"><T k="partners.back" /></Link>

      <div className="flex flex-col gap-6 sm:flex-row">
        <div className="w-full shrink-0 overflow-hidden rounded-2xl ring-1 ring-white/10 sm:w-80">
          {p.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.image_url} alt={p.name} className="aspect-[4/3] w-full object-cover" />
          ) : (
            <div className="flex aspect-[4/3] items-center justify-center bg-gradient-to-br from-violet/35 via-ticket/15 to-sunset/10 text-7xl">{PARTNER_EMOJI[p.type]}</div>
          )}
        </div>
        <div className="flex-1 space-y-4">
          <div>
            <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-bold text-primary">
              {PARTNER_EMOJI[p.type]} <T k={`partners.one.${p.type}`} />
            </span>
            <h1 className="mt-2 text-3xl font-bold text-text sm:text-4xl">{p.name}</h1>
            {p.name_ne && <p className="text-lg text-muted">{p.name_ne}</p>}
          </div>
          {(p.blurb || p.blurb_ne) && (
            <p className="max-w-2xl text-text/90">
              <L en={p.blurb ?? p.blurb_ne ?? ""} ne={p.blurb_ne} />
            </p>
          )}
          <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
            {(p.address || p.area) && (
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted"><T k="partners.address" /></dt>
                <dd className="text-text">{[p.address, p.area].filter(Boolean).join(", ")}</dd>
              </div>
            )}
            {p.hours && (
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted"><T k="partners.hours" /></dt>
                <dd className="text-text">{p.hours}</dd>
              </div>
            )}
            {p.phone && (
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted"><T k="partners.phone" /></dt>
                <dd><a href={`tel:${p.phone.replace(/\s/g, "")}`} className="text-primary">{p.phone}</a></dd>
              </div>
            )}
            {p.since && (
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted"><T k="partners.since" /></dt>
                <dd className="text-text">{formatDate(p.since)}</dd>
              </div>
            )}
          </dl>
          <div className="flex flex-wrap gap-2">
            <a href={partnerMapUrl(p)} target="_blank" rel="noopener" className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-bg transition hover:brightness-110">
              📍 <T k="partners.map" />
            </a>
            {socials.map((s) => (
              <a key={s.href!} href={s.href!} target="_blank" rel="noopener" className="glass rounded-xl px-4 py-2 text-sm font-semibold text-text transition hover:bg-white/10">
                {s.label} ↗
              </a>
            ))}
          </div>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-text"><T k="partners.upcoming" /></h2>
        {on.plays.length + on.events.length === 0 ? (
          <p className="glass rounded-2xl p-6 text-sm text-muted"><T k="partners.noneUpcoming" /></p>
        ) : (
          <ul className="space-y-2">
            {on.plays.map((x) => (
              <li key={x.id}>
                <Link href={`/stage/${x.id}/`} className="flex items-center justify-between gap-3 rounded-2xl bg-card p-4 ring-1 ring-white/10 transition hover:ring-white/25">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-text">🎭 <L en={x.title} ne={x.title_ne} /></span>
                    <span className="block truncate text-xs text-muted">
                      {x.start_date ? `${formatDate(x.start_date)}${x.end_date ? ` – ${formatDate(x.end_date)}` : ""}` : ""}
                      {x.show_times ? ` · ${x.show_times}` : ""}
                    </span>
                  </span>
                  <PlayStatusBadge start_date={x.start_date} end_date={x.end_date} status={x.status} />
                </Link>
              </li>
            ))}
            {on.events.map((x) => (
              <li key={x.id} className="flex items-center justify-between gap-3 rounded-2xl bg-card p-4 ring-1 ring-white/10">
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-text">✦ {x.title}</span>
                  <span className="block truncate text-xs text-muted">
                    {new Date(x.starts_at).toLocaleString("en-GB", { timeZone: "Asia/Kathmandu", weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
                  </span>
                </span>
                {x.booking_url && (
                  <a href={x.booking_url} target="_blank" rel="noopener" className="shrink-0 rounded-xl bg-brand px-3 py-1.5 text-xs font-semibold text-white">
                    <T k="btn.getTickets" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}
