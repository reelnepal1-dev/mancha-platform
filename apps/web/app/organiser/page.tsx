import type { Metadata } from "next";

import { OrganiserPortal } from "@/components/OrganiserPortal";

export const metadata: Metadata = {
  title: "Organiser portal — Mancha",
  description: "Theatres, organisers, acting schools and publishers: list on Mancha and track how many people tap Book.",
  alternates: { canonical: "/organiser/" },
  robots: { index: false },
};

export default function OrganiserPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <OrganiserPortal />
    </div>
  );
}
