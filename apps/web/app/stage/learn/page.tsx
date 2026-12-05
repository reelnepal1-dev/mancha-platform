import type { Metadata } from "next";
import Link from "next/link";

import data from "@/data/courses.json";
import { npr } from "@/lib/format";

export const metadata: Metadata = {
  title: "Learn Acting & Theatre in Nepal — Courses, Labs, Workshops",
  description:
    "Acting classes, theatre labs, workshops, kids' drama classes and degrees in Kathmandu, Pokhara and across Nepal, with fees and how to apply.",
  alternates: { canonical: "/stage/learn/" },
};

type Course = {
  name: string;
  provider: string;
  city: string;
  venue?: string;
  type?: string;
  duration?: string;
  intake?: string;
  fee_npr?: number;
  fee_note?: string;
  eligibility?: string;
  apply_url?: string;
  phone?: string;
  email?: string;
  image_url?: string;
  source?: string;
  group: "open" | "running" | "recurring" | "past";
  year?: number;
};

const GROUPS: { key: Course["group"]; title: string; note: string }[] = [
  { key: "open", title: "Open now", note: "Taking applications or starting soon." },
  { key: "running", title: "Batch running", note: "A batch is on now; ask about the next one." },
  { key: "recurring", title: "Runs regularly", note: "No date announced yet. Contact them for the next intake." },
  { key: "past", title: "Ran recently", note: "Worth watching for a repeat." },
];

export default function LearnPage() {
  const courses = (data as { as_of: string; courses: Course[] }).courses;
  return (
    <div className="space-y-10">
      <div>
        <Link href="/stage/" className="text-sm text-primary">← Stage</Link>
        <h1 className="mt-2 text-3xl font-bold text-text">Learn acting & theatre</h1>
        <p className="mt-1 text-muted">Classes, labs, workshops and degrees across Nepal. Updated {data.as_of}.</p>
      </div>
      {GROUPS.map((g) => {
        const list = courses.filter((c) => c.group === g.key);
        if (!list.length) return null;
        return (
          <section key={g.key} className="space-y-3">
            <div>
              <h2 className="text-2xl font-bold text-text">{g.title}</h2>
              <p className="text-sm text-muted">{g.note}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((c) => (
                <article key={c.name + c.provider} className="flex flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-white/10">
                  {c.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.image_url} alt={c.name} loading="lazy" className="h-36 w-full object-cover" />
                  )}
                  <div className="flex flex-1 flex-col gap-2 p-4">
                    <div className="flex flex-wrap gap-1.5 text-xs">
                      {c.type && <span className="rounded-full bg-bg px-2 py-0.5 text-primary ring-1 ring-white/10">{c.type}</span>}
                      <span className="rounded-full bg-bg px-2 py-0.5 text-muted ring-1 ring-white/10">{c.city}</span>
                    </div>
                    <h3 className="font-semibold text-text">{c.name}</h3>
                    <p className="text-sm text-muted">{c.provider}</p>
                    <dl className="space-y-1 text-sm">
                      {c.duration && <div><dt className="inline text-muted">Duration: </dt><dd className="inline text-text">{c.duration}</dd></div>}
                      {c.intake && <div><dt className="inline text-muted">Intake: </dt><dd className="inline text-text">{c.intake}</dd></div>}
                      {c.fee_npr != null && <div><dt className="inline text-muted">Fee: </dt><dd className="inline font-semibold text-primary">{npr(c.fee_npr)}</dd></div>}
                    </dl>
                    <div className="mt-auto flex flex-wrap gap-3 pt-2 text-sm">
                      {c.apply_url && <a href={c.apply_url} target="_blank" rel="noopener" className="rounded-full bg-primary px-3 py-1 font-semibold text-bg">Apply / details</a>}
                      {c.phone && c.phone.replace(/[^\d]/g, "").length > 5 && <a href={`tel:${c.phone.split(/[,/]/)[0].replace(/[^\d+]/g, "")}`} className="py-1 text-primary">Call</a>}
                      {c.email && <a href={`mailto:${c.email}`} className="py-1 text-primary">Email</a>}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
