import type { Metadata } from "next";

import { T } from "@/components/i18n";
import { SubmitForm } from "@/components/SubmitForm";

export const metadata: Metadata = {
  title: "List your play, event or class on Mancha — free",
  description: "Theatre groups, organisers and teachers: list your play, concert, exhibition or acting class on Mancha for free. Featured spots available.",
  alternates: { canonical: "/submit/" },
};

export default function SubmitPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="animate-rise">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl"><T k="submit.h1" /></h1>
        <p className="mt-1 text-muted"><T k="submit.sub" /></p>
      </div>
      <SubmitForm />
    </div>
  );
}
