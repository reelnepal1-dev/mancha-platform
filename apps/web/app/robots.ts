import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/format";
import { SHOW_MOVIES } from "@/lib/features";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/admin/", ...(SHOW_MOVIES ? [] : ["/movies/"])] }], sitemap: `${SITE_URL}/sitemap.xml` };
}
