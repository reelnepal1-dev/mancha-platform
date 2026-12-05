"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { isHype, loadMine, loadStats, ratePlay, type Mine, type Stats } from "@/lib/ratings";
import type { Play } from "@/lib/types";

import { T, useLang } from "./i18n";
import { Poster } from "./Poster";
import { AvgBadge, Stars } from "./Stars";

type Tab = "now" | "soon" | "ended" | "top";

export function RateBrowser({ current, ended }: { current: Play[]; ended: Play[] }) {
  const { lang, t } = useLang();
  const [stats, setStats] = useState<Record<string, Stats>>({});
  const [mine, setMine] = useState<Record<string, Mine>>({});
  const [tab, setTab] = useState<Tab>("now");
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => {
    loadStats().then(setStats);
    loadMine().then(setMine);
  }, []);

  const now = current.filter((p) => !isHype(p.start_date));
  const soon = current.filter((p) => isHype(p.start_date));
  const top = useMemo(
    () =>
      [...current, ...ended]
        .filter((p) => (stats[p.id]?.post_count ?? 0) > 0)
        .sort((a, b) => (stats[b.id].post_avg ?? 0) - (stats[a.id].post_avg ?? 0) || stats[b.id].post_count - stats[a.id].post_count),
    [current, ended, stats],
  );
  const list = tab === "now" ? now : tab === "soon" ? soon : tab === "ended" ? ended : top;

  const rate = async (p: Play, n: number) => {
    const hype = isHype(p.start_date);
    const before = mine[p.id]?.[hype ? "hype" : "post"];
    setMine((m) => ({ ...m, [p.id]: { ...m[p.id], [hype ? "hype" : "post"]: n } }));
    if (await ratePlay(p.id, n)) {
      setSaved(p.id);
      setTimeout(() => setSaved((s) => (s === p.id ? null : s)), 1800);
      loadStats(p.id).then((s) => setStats((x) => ({ ...x, ...s })));
    } else {
      setMine((m) => ({ ...m, [p.id]: { ...m[p.id], [hype ? "hype" : "post"]: before } }));
    }
  };

  const tabs: [Tab, string, number][] = [
    ["now", t("rate.tabNow"), now.length],
    ["soon", t("rate.tabSoon"), soon.length],
    ["ended", t("rate.tabEnded"), ended.length],
    ["top", t("rate.tabTop"), top.length],
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {tabs.map(([k, label, n]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${tab === k ? "bg-primary text-bg" : "glass text-muted hover:text-text"}`}
          >
            {label} <span className="opacity-60">{n}</span>
          </button>
        ))}
      </div>

      {list.length === 0 && <p className="glass rounded-2xl p-6 text-center text-muted"><T k={tab === "top" ? "rate.emptyTop" : "rate.empty"} /></p>}

      <ul className="grid gap-3 sm:grid-cols-2">
        {list.map((p, i) => {
          const hype = isHype(p.start_date);
          const s = stats[p.id];
          const live = current.some((c) => c.id === p.id);
          const title = lang === "ne" && p.title_ne ? p.title_ne : p.title;
          const body = (
            <>
              <div className="w-20 shrink-0 overflow-hidden rounded-xl">
                <Poster src={p.poster_url} alt={`${p.title} poster`} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-lg font-bold text-text">
                  {tab === "top" && <span className="mr-1.5 text-primary">#{i + 1}</span>}
                  {title}
                </p>
                <p className="truncate text-xs text-muted">{[p.venue?.name, p.venue?.city].filter(Boolean).join(", ")}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <AvgBadge avg={s?.post_avg ?? null} count={s?.post_count ?? 0} />
                  {(s?.hype_count ?? 0) > 0 && (
                    <span className="rounded-full bg-violet/20 px-2 py-0.5 text-xs font-semibold text-violet">
                      {t("rate.hypeShort")} {s!.hype_avg!.toFixed(1)} <span className="font-normal opacity-70">({s!.hype_count})</span>
                    </span>
                  )}
                  {!s && <span className="text-xs text-muted"><T k="rate.first" /></span>}
                </div>
              </div>
            </>
          );
          return (
            <li key={p.id} className="glass rounded-2xl p-3">
              {live ? (
                <Link href={`/stage/${p.id}/`} className="flex gap-3">{body}</Link>
              ) : (
                <div className="flex gap-3">{body}</div>
              )}
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/5 pt-3">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                  {saved === p.id ? <span className="text-primary">✓ <T k="rate.saved" /></span> : <T k={hype ? "rate.askHype" : "rate.askPost"} />}
                </span>
                <Stars value={mine[p.id]?.[hype ? "hype" : "post"]} onRate={(n) => rate(p, n)} label={t(hype ? "rate.askHype" : "rate.askPost")} />
              </div>
            </li>
          );
        })}
      </ul>
      <p className="text-center text-xs text-muted"><T k="rate.note" /></p>
    </div>
  );
}

/** Rating box on a play's own page. */
export function PlayRatingBox({ play }: { play: Pick<Play, "id" | "start_date"> }) {
  const { t } = useLang();
  const [s, setS] = useState<Stats | undefined>();
  const [mine, setMine] = useState<number | undefined>();
  const [saved, setSaved] = useState(false);
  const hype = isHype(play.start_date);

  useEffect(() => {
    loadStats(play.id).then((x) => setS(x[play.id]));
    loadMine().then((m) => setMine(m[play.id]?.[hype ? "hype" : "post"]));
  }, [play.id, hype]);

  return (
    <section className="glass flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-display text-lg font-bold text-text"><T k={hype ? "rate.askHype" : "rate.askPost"} /></p>
        <div className="mt-1 flex flex-wrap gap-1.5 text-sm text-muted">
          {s && s.post_count > 0 ? <AvgBadge avg={s.post_avg} count={s.post_count} /> : null}
          {s && s.hype_count > 0 ? (
            <span className="rounded-full bg-violet/20 px-2 py-0.5 text-xs font-semibold text-violet">
              {t("rate.hypeShort")} {s.hype_avg!.toFixed(1)} ({s.hype_count})
            </span>
          ) : null}
          {!s && <T k="rate.first" />}
          {saved && <span className="text-primary">✓ <T k="rate.saved" /></span>}
        </div>
      </div>
      <Stars
        value={mine}
        label={t(hype ? "rate.askHype" : "rate.askPost")}
        onRate={async (n) => {
          setMine(n);
          if (await ratePlay(play.id, n)) {
            setSaved(true);
            loadStats(play.id).then((x) => setS(x[play.id]));
          }
        }}
      />
    </section>
  );
}
