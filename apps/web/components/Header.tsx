"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { useAdminFlag } from "@/lib/adminFlag";

import { SHOW_MOVIES } from "@/lib/features";

import { LangToggle, T, useLang } from "./i18n";
import { NotifyBell } from "./NotifyBell";

const ICON: Record<string, string> = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  stage: "M4 20V10a4 4 0 0 1 8 0v10M12 10a4 4 0 0 1 8 0v10M2.5 20h19",
  events: "M3 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM3 10h18M8 3v4M16 3v4",
  books: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5",
  learn: "M22 10 12 5 2 10l10 5 10-5zM6 12v5c3 2 9 2 12 0v-5",
  movies: "M4 5h16v14H4zM8 5v14M16 5v14M4 9h4M4 15h4M16 9h4M16 15h4",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "M6 6l12 12M18 6 6 18",
  sun: "M12 4V2M12 22v-2M4 12H2M22 12h-2M5.6 5.6 4.2 4.2M19.8 19.8l-1.4-1.4M5.6 18.4l-1.4 1.4M19.8 4.2l-1.4 1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
  moon: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z",
  arrow: "M9 6l6 6-6 6",
  rate: "M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z",
  theatres: "M3 21V8l9-5 9 5v13M3 21h18M8 21v-6h8v6",
  galleries: "M4 4h16v16H4zM4 15l5-5 5 5 2-2 4 4",
  submit: "M12 5v14M5 12h14",
  shop: "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2",
  reading: "M9 2h6l3 7H6zM12 9v9M8 22h8M12 18v4",
  admin: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3zM9 12l2 2 4-4",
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

/** Everything on Mancha, in the side menu. */
const ALL: { href: string; k: string; icon: string }[] = [
  { href: "/", k: "nav.home", icon: "home" },
  { href: "/stage/", k: "nav.stage", icon: "stage" },
  { href: "/events/", k: "nav.events", icon: "events" },
  ...(SHOW_MOVIES ? [{ href: "/movies/", k: "nav.movies", icon: "movies" }] : []),
  { href: "/rate/", k: "rate.title", icon: "rate" },
  { href: "/books/", k: "nav.books", icon: "books" },
  { href: "/reading/", k: "nav.reading", icon: "reading" },
  { href: "/shop/", k: "nav.shop", icon: "shop" },
  { href: "/stage/learn/", k: "footer.learn", icon: "learn" },
  { href: "/stage/theatres/", k: "footer.theatres", icon: "theatres" },
  { href: "/events/galleries/", k: "footer.galleries", icon: "galleries" },
  { href: "/partners/", k: "footer.partners", icon: "partners" },
  { href: "/submit/", k: "nav.list", icon: "submit" },
  { href: "/admin/", k: "nav.admin", icon: "admin" },
];

function useTheme() {
  const [paper, setPaper] = useState(false);
  useEffect(() => setPaper(document.documentElement.dataset.theme === "paper"), []);
  const toggle = () => {
    const next = !paper;
    setPaper(next);
    if (next) document.documentElement.dataset.theme = "paper";
    else delete document.documentElement.dataset.theme;
    try { localStorage.setItem("mancha.theme", next ? "paper" : "dark"); } catch {}
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", next ? "#f4ecdd" : "#07070A");
  };
  return { paper, toggle };
}

function Logo({ size = "md" }: { size?: "md" | "sm" }) {
  return (
    <span className="flex items-baseline gap-2">
      <span className={`font-logo leading-none text-ticket ${size === "md" ? "text-[30px]" : "text-2xl"}`}>मञ्च</span>
      <span className="font-display text-base font-semibold italic text-muted">mancha</span>
    </span>
  );
}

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
  const { t } = useLang();
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const admin = useAdminFlag();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  // The Living Stage preview (/preview/) draws its own proposed navigation.
  if (path.startsWith("/preview")) return null;
  if (path.startsWith("/admin")) {
    return (
      <header className="sticky top-0 z-40 px-3 pt-3">
        <div className="glass mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-3 py-2">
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
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-2xl bg-bg/90 px-3 py-2 shadow-2xl shadow-black/40 ring-1 ring-white/10 backdrop-blur-xl">
          <Link href="/" className="flex min-h-11 shrink-0 items-center" aria-label="Mancha home">
            <Logo />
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
            <button type="button" onClick={theme.toggle} aria-label={theme.paper ? "Dark mode" : "Paper mode"} title={theme.paper ? "Dark mode" : "Paper mode"} className="grid h-10 w-10 place-items-center rounded-xl text-muted transition hover:bg-white/5 hover:text-text">
              <Icon name={theme.paper ? "moon" : "sun"} className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => setOpen(true)} aria-label={t("lp.me.everything")} aria-expanded={open} className="grid h-10 w-10 place-items-center rounded-xl text-muted transition hover:bg-white/5 hover:text-text">
              <Icon name="menu" className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <aside
            role="dialog"
            aria-label={t("lp.me.everything")}
            onClick={(e) => e.stopPropagation()}
            className="side-panel absolute inset-y-0 right-0 flex w-[min(86vw,340px)] flex-col overflow-y-auto bg-bg px-4 pb-8 pt-4 shadow-2xl ring-1 ring-white/10"
          >
            <div className="mb-4 flex items-center justify-between">
              <Logo size="sm" />
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="grid h-11 w-11 place-items-center rounded-xl text-muted hover:bg-white/5 hover:text-text">
                <Icon name="close" className="h-5 w-5" />
              </button>
            </div>
            <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-[0.2em] text-ticket">{t("lp.me.everything")}</p>
            <ul className="space-y-1">
              {ALL.filter((n) => admin || n.href !== "/admin/").map((n) => {
                const on = n.href === "/" ? path === "/" : path.startsWith(n.href) && !(n.href === "/stage/" && (path.startsWith("/stage/learn") || path.startsWith("/stage/theatres"))) && !(n.href === "/events/" && path.startsWith("/events/galleries"));
                return (
                  <li key={n.href}>
                    <Link href={n.href} aria-current={on ? "page" : undefined} className={`flex min-h-12 items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition ${on ? "bg-primary/15 text-primary" : "text-text hover:bg-white/5"}`}>
                      <Icon name={n.icon} className="h-5 w-5 shrink-0 opacity-80" />
                      <span className="flex-1"><T k={n.k} /></span>
                      <Icon name="arrow" className="h-4 w-4 text-muted" />
                    </Link>
                  </li>
                );
              })}
            </ul>
            <button type="button" onClick={theme.toggle} className="mt-5 flex min-h-12 items-center gap-3 rounded-xl px-3 text-[15px] font-medium text-text ring-1 ring-white/10 hover:bg-white/5">
              <Icon name={theme.paper ? "moon" : "sun"} className="h-5 w-5" />
              {theme.paper ? "Dark mode · अँध्यारो" : "Paper mode · कागज"}
            </button>
          </aside>
        </div>
      )}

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
