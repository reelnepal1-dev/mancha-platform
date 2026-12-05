import type { Metadata } from "next";

import { SubmitForm } from "@/components/SubmitForm";

export const metadata: Metadata = {
  title: "List your play, event, class or book on Mancha — free",
  description: "Theatre groups, organisers and teachers: list your play, concert, exhibition or acting class on Mancha for free. Featured spots available.",
  alternates: { canonical: "/submit/" },
};

export default function SubmitPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <SubmitForm />
    </div>
  );
}
