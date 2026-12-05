import Link from "next/link";

type Props = { title: string; kicker?: string; href?: string; children: React.ReactNode; empty?: boolean; emptyText?: string };

export function Section({ title, kicker, href, children, empty, emptyText = "Nothing listed yet. Check back soon." }: Props) {
  return (
    <section className="animate-rise space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          {kicker && <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{kicker}</p>}
          <h2 className="text-2xl font-bold text-text sm:text-3xl">{title}</h2>
        </div>
        {href && (
          <Link href={href} className="glass shrink-0 rounded-full px-3.5 py-1.5 text-sm text-text transition hover:bg-white/10">
            See all →
          </Link>
        )}
      </div>
      {empty ? <p className="glass rounded-2xl p-6 text-sm text-muted">{emptyText}</p> : children}
    </section>
  );
}
