import type { MetadataRoute } from "next";

import { getMovies, getPlays } from "@/lib/data";
import { SHOW_MOVIES } from "@/lib/features";
import { SITE_URL } from "@/lib/format";
import { getPartners } from "@/lib/partners";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [movies, plays] = await Promise.all([SHOW_MOVIES ? getMovies(1000) : Promise.resolve([]), getPlays()]);
  const now = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    ...(SHOW_MOVIES ? [{ url: `${SITE_URL}/movies/`, lastModified: now, changeFrequency: "daily" as const, priority: 0.9 }] : []),
    { url: `${SITE_URL}/stage/`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/events/`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/books/`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/stage/theatres/`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    { url: `${SITE_URL}/rate/`, lastModified: now, changeFrequency: "daily", priority: 0.7 },
    { url: `${SITE_URL}/stage/learn/`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    { url: `${SITE_URL}/events/galleries/`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/submit/`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/partners/`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    ...getPartners().map((p) => ({ url: `${SITE_URL}/partners/${p.slug}/`, changeFrequency: "weekly" as const, priority: 0.5 })),
    ...movies.map((m) => ({ url: `${SITE_URL}/movies/${m.id}/`, changeFrequency: "daily" as const, priority: 0.7 })),
    ...plays.map((p) => ({ url: `${SITE_URL}/stage/${p.id}/`, changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
