import type { Metadata } from "next";

import Link from "next/link";

import { SubmitForm } from "@/components/SubmitForm";

export const metadata: Metadata = {
  title: "List your play, event, class or book on Mancha — free",
  description: "Theatre groups, organisers and teachers: list your play, concert, exhibition or acting class on Mancha for free. Featured spots available.",
  alternates: { canonical: "/submit/" },
};

export default function SubmitPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <p className="mb-4 rounded-xl bg-primary/10 px-4 py-2 text-sm text-text ring-1 ring-primary/30">Organiser? <Link href="/organiser/" className="font-semibold text-primary">Sign in to the organiser portal</Link> to track your listings and Book taps.</p>
      <SubmitForm />
    </div>
  );
}
