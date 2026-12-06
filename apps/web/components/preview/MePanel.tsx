"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useLang } from "@/components/i18n";
import { NotifyBell } from "@/components/NotifyBell";

import { Icon, MithilaDivider } from "./art";
import { FLAG } from "./lsData";
import { readSaved, type SavedPlay } from "./PlayDetail";
import { MORE } from "./StageShell";

/** "Me" tab (preview): saved plays, new-show alerts, Theatre Passport teaser, and every other feature. */
export function MePanel() {
  const { t, lang } = useLang();
  const [saved, setSaved] = useState<SavedPlay[]>([]);
  const [push, setPush] = useState(true);
  useEffect(() => {
    setSaved(readSaved());
    setPush("serviceWorker" in navigator && "PushManager" in window && "Notification" in window);
  }, []);

  return (
    <div className="ls-me">
      <h1 className="ls-h ls-me-title">{t("lp.me.title")}</h1>

      <section className="ls-me-card" style={{ ["--flag" as string]: FLAG.play }}>
        <h2 className="ls-h">{t("lp.me.saved")}</h2>
        {saved.length ? (
          <ul className="ls-me-list">
            {saved.map((p) => (
              <li key={p.id}>
                <Link href={`/preview/play/${p.id}/`}>
                  <Icon name="heart" /> {lang === "ne" && p.title_ne ? p.title_ne : p.title}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="ls-muted">{t("lp.me.savedEmpty")}</p>
        )}
        <p className="ls-note">{t("lp.me.savedNote")}</p>
      </section>

      <section className="ls-me-card" style={{ ["--flag" as string]: FLAG.art }}>
        <h2 className="ls-h">{t("lp.me.alerts")}</h2>
        <div className="ls-me-row">
          <p className="ls-muted">{push ? t("lp.me.alertsSub") : t("lp.me.alertsNone")}</p>
          <div className="ls-bell">
            <NotifyBell />
          </div>
        </div>
      </section>

      <section className="ls-me-card ls-passport" style={{ ["--flag" as string]: FLAG.lit }}>
        <div>
          <h2 className="ls-h">{t("lp.me.passport")}</h2>
          <p className="ls-muted">{t("lp.me.passportSub")}</p>
        </div>
        <span className="ls-stamp" aria-hidden>
          <span className="ls-dev">मञ्च</span>
          <small>{t("lp.me.soon")}</small>
        </span>
      </section>

      <MithilaDivider uid="me" color={FLAG.youth} />
      <section>
        <p className="ls-eyebrow">{t("lp.me.everything")}</p>
        <ul className="ls-me-links">
          {MORE.map((m) => (
            <li key={m.href}>
              <Link href={m.href}>
                {t(m.k)} <Icon name="arrow" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
