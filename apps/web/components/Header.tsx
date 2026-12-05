"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { SHOW_MOVIES } from "@/lib/features";

const NAV = [
  { href: "/", label: "Home", icon: "⌂" },
  ...(SHOW_MOVIES ? [{ href: "/movies/", label: "Movies", icon: "🎬" }] : []),
  { href: "/stage/", label: "Stage", icon: "🎭" },
  { href: "/events/", label: "Events", icon: "✦" },
  { href: "/stage/learn/", label: "Learn", icon: "✎" },
];

const isActive = (path: string, href: string) =>
  href === "/" ? path === "/" : href === "/stage/" ? path.startsWith("/stage") && !path.startsWith("/stage/learn") : path.startsWith(href);

export function Header() {
  const path = usePathname() || "/";
  return (
    <>
      <header className="sticky top-0 z-40 px-3 pt-3">
        <div className="glass mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-2xl px-3 py-2 shadow-2xl shadow-black/40">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Mancha home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-mark.svg" alt="" width={34} height={34} className="h-[34px] w-[34px]" />
            <span className="font-display text-xl font-bold tracking-tight text-text">mancha</span>
            <span className="hidden rounded-full bg-white/5 px-2 py-0.5 text-xs text-muted sm:inline">मञ्च</span>
          </Link>
          <nav className="hidden gap-1 text-sm md:flex">
            {NAV.map((n) => {
              const on = isActive(path, n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={`rounded-xl px-3.5 py-2 font-medium transition ${
                    on ? "bg-primary text-bg" : "text-muted hover:bg-white/5 hover:text-text"
                  }`}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>
          <Link
            href="/events/"
            className="rounded-xl bg-brand px-3.5 py-2 text-sm font-semibold text-white shadow-lg shadow-ticket/25 transition hover:brightness-110 md:hidden"
          >
            This week ✦
          </Link>
        </div>
      </header>

      {/* App-style bottom bar on phones */}
      <nav className="glass fixed inset-x-3 bottom-3 !bg-bg/85 z-40 flex justify-around rounded-2xl px-2 py-1.5 shadow-2xl shadow-black/60 md:hidden">
        {NAV.map((n) => {
          const on = isActive(path, n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium transition ${
                on ? "bg-primary/15 text-primary" : "text-muted"
              }`}
            >
              <span className="text-lg leading-none">{n.icon}</span>
              {n.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
