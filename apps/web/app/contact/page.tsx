import type { Metadata } from "next";

import { ContactForm } from "@/components/ContactForm";
import { T } from "@/components/i18n";

export const metadata: Metadata = {
  title: "Contact Mancha — partners, featured listings, classes",
  description: "Questions about listing your show, becoming a partner, featured spots or advertising on Mancha. Send us a message and we will reply.",
  alternates: { canonical: "/contact/" },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="animate-rise">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl"><T k="contact.title" /></h1>
        <p className="mt-1 text-muted"><T k="contact.sub" /></p>
      </div>
      <ContactForm />
    </div>
  );
}
