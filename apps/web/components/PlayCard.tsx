import Link from "next/link";

import { formatDate, npr } from "@/lib/format";
import type { Play } from "@/lib/types";

import { PlayStatusBadge } from "./PlayStatusBadge";
import { Poster } from "./Poster";

export function PlayCard({ play }: { play: Play }) {
  const minPrice = play.play_ticket_tiers?.length
    ? Math.min(...play.play_ticket_tiers.map((t) => t.price_npr))
    : null;
  return (
    <Link
      href={`/stage/${play.id}/`}
      className="group relative block overflow-hidden rounded-3xl bg-card ring-1 ring-white/10 transition duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-violet/20 hover:ring-white/25"
    >
      <div className="relative overflow-hidden">
        <Poster src={play.poster_url} alt={`${play.title} poster`} />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/95 via-black/50 to-transparent" />
        <div className="absolute left-2.5 top-2.5">
          <PlayStatusBadge start_date={play.start_date} end_date={play.end_date} status={play.status} />
        </div>
        {minPrice != null && (
          <span className="absolute right-2.5 top-2.5 rounded-full bg-black/60 px-2.5 py-0.5 text-[11px] font-bold text-primary backdrop-blur">
            {npr(minPrice)}
          </span>
        )}
        <div className="absolute inset-x-0 bottom-0 space-y-0.5 p-3">
          <h3 className="line-clamp-2 text-base font-bold leading-tight text-white">{play.title}</h3>
          <p className="line-clamp-1 text-xs text-white/70">{play.venue?.name ?? "Venue TBA"}</p>
          <p className="text-[11px] text-white/50">
            {play.start_date ? `${formatDate(play.start_date)}${play.end_date ? ` – ${formatDate(play.end_date)}` : ""}` : "Dates TBA"}
          </p>
        </div>
      </div>
    </Link>
  );
}
