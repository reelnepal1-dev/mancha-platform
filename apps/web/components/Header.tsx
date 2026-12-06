"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { SHOW_MOVIES } from "@/lib/features";

import { LangToggle, T } from "./i18n";
import { NotifyBell } from "./NotifyBell";

const ICON: Record<string, string> = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  stage: "M4 20V10a4 4 0 0 1 8 0v10M12 10a4 4 0 0 1 8 0v10M2.5 20h19",
  events: "M3 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM3 10h18M8 3v4M16 3v4",
  books: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5",
  learn: "M22 10 12 5 2 10l10 5 10-5zM6 12v5c3 2 9 2 12 0v-5",
  movies: "M4 5h16v14H4zM8 5v14M16 5v14M4 9h4M4 15h4M16 9h4M16 15h4",
  partners: "M3 9 4.5 4h15L21 9M3 9v11h18V9M3 9h18M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M9 20v-5h6v5",
};

type NavItem = { href: string; k: string; icon: string; desktopOnly?: boolean };

const NAV: NavItem[] = [
  { href: "/", k: "nav.home", icon: "home" },
  { href: "/stage/", k: "nav.stage", icon: "stage" },
  { href: "/events/", k: "nav.events", icon: "events" },
  ...(SHOW_MOVIES ? [{ href: "/movies/", k: "nav.movies", icon: "movies" }] : []),
  { href: "/books/", k: "nav.books", icon: "books" },
  { href: "/stage/learn/", k: "nav.learn", icon: "learn" },
  // Phones keep a 5-tab bottom bar; Partners is reachable there from the footer.
  { href: "/partners/", k: "nav.partners", icon: "partners", desktopOnly: true },
];

const isActive = (path: string, href: string) =>
  href === "/" ? path === "/" : href === "/stage/" ? path.startsWith("/stage") && !path.startsWith("/stage/learn") : path.startsWith(href);

function Icon({ name, className = "" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d={ICON[name]} />
    </svg>
  );
}

export function Header() {
  const path = usePathname() || "/";
  // The Living Stage preview (/preview/) draws its own proposed navigation.
  if (path.startsWith("/preview")) return null;
  if (path.startsWith("/admin")) {
    return (
      <header className="sticky top-0 z-40 px-3 pt-3">
        <div className="glass mx-auto flex max-w-6xl items-center justify-between rounded-2xl px-3 py-2">
          <Link href="/" className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-mark.svg" alt="" width={30} height={30} />
            <span className="font-display text-lg font-bold">mancha</span>
            <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs font-bold text-primary">admin</span>
          </Link>
          <Link href="/" className="text-sm text-muted hover:text-text">View site ↗</Link>
        </div>
      </header>
    );
  }
  return (
    <>
      <header className="sticky top-0 z-40 px-3 pt-3">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-2xl bg-bg/90 px-3 py-2 shadow-2xl shadow-black/40 ring-1 ring-white/10 backdrop-blur-xl">
          <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="Mancha home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-mark.svg" alt="" width={34} height={34} className="h-[34px] w-[34px]" />
            <span className="font-display text-xl font-bold tracking-tight text-text">mancha</span>
            <span className="hidden rounded-full bg-white/5 px-2 py-0.5 text-xs text-muted lg:inline">मञ्च</span>
          </Link>
          <nav className="hidden gap-1 text-sm md:flex">
            {NAV.map((n) => {
              const on = isActive(path, n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={`flex items-center gap-1.5 rounded-xl px-3 py-2 font-medium transition ${on ? "bg-primary text-bg" : "text-muted hover:bg-white/5 hover:text-text"}`}
                >
                  <Icon name={n.icon} className="h-4 w-4" />
                  <T k={n.k} />
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/submit/" className="hidden rounded-xl bg-brand px-3.5 py-2 text-sm font-semibold text-white shadow-lg shadow-ticket/25 transition hover:brightness-110 lg:inline-block">
              + <T k="nav.list" />
            </Link>
            <NotifyBell />
            <LangToggle />
          </div>
        </div>
      </header>

      {/* App-style bottom bar on phones: max 5 tabs, icon + label */}
      <nav className="fixed inset-x-3 bottom-3 z-40 flex justify-around rounded-2xl bg-bg/90 px-1.5 py-1.5 shadow-2xl shadow-black/60 ring-1 ring-white/10 backdrop-blur-xl md:hidden" aria-label="Main">
        {NAV.filter((n) => !n.desktopOnly).map((n) => {
          const on = isActive(path, n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              aria-current={on ? "page" : undefined}
              className={`flex flex-1 flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold transition ${on ? "bg-primary/15 text-primary" : "text-muted"}`}
            >
              <Icon name={n.icon} className="h-[22px] w-[22px]" />
              <T k={n.k} />
            </Link>
          );
        })}
      </nav>
    </>
  );
}
