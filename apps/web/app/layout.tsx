import type { Metadata, Viewport } from "next";
import { Inter, Rozha_One, Space_Grotesk } from "next/font/google";
import Link from "next/link";

import { Header } from "@/components/Header";
import { LangProvider, T } from "@/components/i18n";
import { RefTracker } from "@/components/RefTracker";
import { SITE_URL } from "@/lib/format";

import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-grotesk", display: "swap" });
const rozha = Rozha_One({ weight: "400", subsets: ["devanagari"], variable: "--font-rozha", display: "swap" });

/** Applies the saved dark/paper theme before paint. */
const THEME_BOOT = `try{var t=localStorage.getItem("mancha.theme");if(t==="paper")document.documentElement.dataset.theme="paper"}catch(e){}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Mancha (मञ्च) — Theatre, Concerts & Events in Nepal",
    template: "%s | Mancha",
  },
  description:
    "Discover what's on in Nepal: live theatre, concerts, exhibitions, expos and festivals — with spoiler-free synopses, prices in NPR and ticket links.",
  keywords: ["Kathmandu theatre", "Nepali natak", "Nepal events", "concerts Kathmandu", "art exhibition Kathmandu", "acting classes Nepal"],
  openGraph: { type: "website", siteName: "Mancha", locale: "en_NP" },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#07070A", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`h-full antialiased ${inter.variable} ${grotesk.variable} ${rozha.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      </head>
      <body className="relative flex min-h-full flex-col overflow-x-hidden bg-bg font-sans text-text">
        {/* ambient glow */}
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="animate-drift absolute -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-violet/25 blur-[120px]" />
          <div className="animate-drift absolute -right-32 top-1/3 h-[24rem] w-[24rem] rounded-full bg-ticket/15 blur-[120px] [animation-delay:-6s]" />
          <div className="animate-drift absolute bottom-0 left-1/3 h-[20rem] w-[20rem] rounded-full bg-primary/10 blur-[120px] [animation-delay:-12s]" />
        </div>
        <LangProvider>
        <RefTracker />
        <Header />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-28 lg:px-8 pt-8 md:pb-12">{children}</main>
        <footer className="mx-auto mb-24 w-full max-w-7xl px-4 md:mb-6">
          <div className="glass flex flex-col items-center justify-between gap-3 rounded-2xl px-5 py-4 text-xs text-muted sm:flex-row">
            <span>
              <span className="font-logo text-base text-ticket">मञ्च</span> <span className="font-display font-bold text-text">mancha</span> · <T k="footer.tag" />
            </span>
            <span className="flex flex-wrap justify-center gap-4">
              <Link href="/stage/theatres/" className="hover:text-text"><T k="footer.theatres" /></Link>
              <Link href="/events/galleries/" className="hover:text-text"><T k="footer.galleries" /></Link>
              <Link href="/rate/" className="hover:text-text"><T k="rate.title" /></Link>
              <Link href="/books/" className="hover:text-text"><T k="nav.books" /></Link>
              <Link href="/partners/" className="hover:text-text"><T k="footer.partners" /></Link>
              <Link href="/submit/" className="font-semibold text-primary hover:underline"><T k="nav.list" /></Link>
              <Link href="/organiser/" className="hover:text-text">Organisers</Link>
              <Link href="/contact/" className="hover:text-text">Contact</Link>
              <Link href="/admin/" className="text-[10px] opacity-50 hover:opacity-100">admin</Link>
            </span>
          </div>
        </footer>
        </LangProvider>
      </body>
    </html>
  );
}
