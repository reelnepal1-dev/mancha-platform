"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

import { useLang } from "@/components/i18n";

import { Icon } from "./art";

type ThemeMode = "auto" | "day" | "night";
type Ctx = { lessMotion: boolean };
const ShellCtx = createContext<Ctx>({ lessMotion: false });
export const useShell = () => useContext(ShellCtx);

/** Proposed Living Stage navigation. Every tab points at an existing live route (Me is preview-only). */
export const TABS = [
  { k: "lp.nav.home", href: "/preview/", icon: "home", match: (p: string) => p === "/preview" || p === "/preview/" },
  { k: "lp.nav.stage", href: "/stage/", icon: "stage", match: (p: string) => p.startsWith("/preview/play") || (p.startsWith("/stage") && !p.startsWith("/stage/learn")) },
  { k: "lp.nav.events", href: "/events/", icon: "events", match: (p: string) => p.startsWith("/events") },
  { k: "lp.nav.rate", href: "/rate/", icon: "rate", match: (p: string) => p.startsWith("/rate") },
  { k: "lp.nav.me", href: "/preview/me/", icon: "me", match: (p: string) => p.startsWith("/preview/me") },
] as const;

/** Everything else on Mancha — kept in the "More" menu and the footer so nothing is lost. */
export const MORE = [
  { k: "nav.books", href: "/books/" },
  { k: "footer.learn", href: "/stage/learn/" },
  { k: "footer.theatres", href: "/stage/theatres/" },
  { k: "footer.galleries", href: "/events/galleries/" },
  { k: "footer.partners", href: "/partners/" },
  { k: "nav.list", href: "/submit/" },
] as const;

/** Runs before paint: sets theme + motion on <html> and skips the curtain on repeat visits. */
export const BOOT_SCRIPT = `try{var d=document.documentElement,m=localStorage.getItem('ls.theme')||'auto',h=new Date().getHours();d.dataset.lsTheme=m==='auto'?(h>=6&&h<18?'day':'night'):m;var lm=localStorage.getItem('ls.motion')==='less'||matchMedia('(prefers-reduced-motion: reduce)').matches;d.dataset.lsMotion=lm?'less':'full';if(lm||sessionStorage.getItem('ls.curtain'))d.classList.add('ls-nocurtain');sessionStorage.setItem('ls.curtain','1')}catch(e){}`;

function resolve(m: ThemeMode): "day" | "night" {
  if (m !== "auto") return m;
  const h = new Date().getHours();
  return h >= 6 && h < 18 ? "day" : "night";
}

export function StageShell({ children }: { children: ReactNode }) {
  const path = usePathname() || "/preview/";
  const { t, lang, setLang } = useLang();
  const [mode, setMode] = useState<ThemeMode>("auto");
  const [lessMotion, setLessMotion] = useState(false);
  const [more, setMore] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("ls.theme") as ThemeMode | null;
    if (saved === "day" || saved === "night" || saved === "auto") setMode(saved);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setLessMotion(reduce || localStorage.getItem("ls.motion") === "less");
  }, []);

  useEffect(() => {
    document.documentElement.dataset.lsTheme = resolve(mode);
    if (mode !== "auto") return;
    const id = window.setInterval(() => (document.documentElement.dataset.lsTheme = resolve("auto")), 60_000);
    return () => window.clearInterval(id);
  }, [mode]);

  useEffect(() => {
    document.documentElement.dataset.lsMotion = lessMotion ? "less" : "full";
  }, [lessMotion]);

  useEffect(() => setMore(false), [path]);

  const cycleTheme = useCallback(() => {
    const next: ThemeMode = mode === "auto" ? "day" : mode === "day" ? "night" : "auto";
    setMode(next);
    localStorage.setItem("ls.theme", next);
  }, [mode]);

  const toggleMotion = useCallback(() => {
    setLessMotion((v) => {
      localStorage.setItem("ls.motion", v ? "full" : "less");
      return !v;
    });
  }, []);

  const themeIcon = mode === "auto" ? "auto" : mode === "day" ? "sun" : "moon";
  const themeLabel = `${t(`lp.${mode}`)}`;

  const MotionToggle = (
    <button type="button" className="ls-switch" role="switch" aria-checked={lessMotion} onClick={toggleMotion}>
      <span className="ls-switch-track"><span className="ls-switch-dot" /></span>
      {t("lp.lessMotion")}
    </button>
  );

  return (
    <ShellCtx.Provider value={{ lessMotion }}>
      <div className="ls-root">
        <div className="ls-banner">
          <span>
            <b>✦ {t("lp.banner")}</b>
          </span>
          <Link href="/">{t("lp.back")} →</Link>
        </div>

        <header className="ls-header">
          <Link href="/preview/" className="ls-logo" aria-label="Mancha preview home">
            <span className="ls-logo-dev">मञ्च</span>
            <span className="ls-logo-en">mancha</span>
          </Link>
          <nav className="ls-topnav" aria-label="Main">
            {TABS.map((tab) => (
              <Link key={tab.href} href={tab.href} className="ls-topnav-item" aria-current={tab.match(path) ? "page" : undefined}>
                <Icon name={tab.icon} />
                {t(tab.k)}
              </Link>
            ))}
          </nav>
          <div className="ls-header-tools">
            <div className="ls-lang" role="group" aria-label="Language">
              {(["en", "ne"] as const).map((l) => (
                <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l}>
                  {l === "en" ? "EN" : "ने"}
                </button>
              ))}
            </div>
            <button type="button" className="ls-iconbtn" onClick={cycleTheme} aria-label={themeLabel} title={themeLabel}>
              <Icon name={themeIcon} />
            </button>
            <button type="button" className="ls-iconbtn" onClick={() => setMore((v) => !v)} aria-expanded={more} aria-controls="ls-more" aria-label={t("lp.nav.more")}>
              <Icon name={more ? "close" : "more"} />
            </button>
          </div>
        </header>

        {more && (
          <div className="ls-more-wrap" onClick={() => setMore(false)}>
            <div id="ls-more" className="ls-more" role="dialog" aria-label={t("lp.nav.more")} onClick={(e) => e.stopPropagation()}>
              <p className="ls-eyebrow">{t("lp.me.everything")}</p>
              <ul>
                {MORE.map((m) => (
                  <li key={m.href}>
                    <Link href={m.href}>
                      {t(m.k)} <Icon name="arrow" />
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="ls-more-tools">
                <button type="button" className="ls-chipbtn" onClick={cycleTheme}>
                  <Icon name={themeIcon} /> {themeLabel}
                </button>
                {MotionToggle}
              </div>
            </div>
          </div>
        )}

        <div className="ls-main">{children}</div>

        <footer className="ls-footer">
          <div className="ls-footer-brand">
            <span className="ls-logo-dev">मञ्च</span>
            <span>{t("lp.title")}</span>
          </div>
          <nav className="ls-footer-links" aria-label="Footer">
            {TABS.map((tab) => (
              <Link key={tab.href} href={tab.href}>{t(tab.k)}</Link>
            ))}
            {MORE.map((m) => (
              <Link key={m.href} href={m.href}>{t(m.k)}</Link>
            ))}
          </nav>
          <div className="ls-footer-tools">
            {MotionToggle}
            <Link href="/">{t("lp.back")} →</Link>
          </div>
        </footer>

        <nav className="ls-tabbar" aria-label="Main">
          {TABS.map((tab) => {
            const on = tab.match(path);
            return (
              <Link key={tab.href} href={tab.href} className="ls-tab" aria-current={on ? "page" : undefined}>
                <Icon name={tab.icon} />
                <span>{t(tab.k)}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </ShellCtx.Provider>
  );
}
