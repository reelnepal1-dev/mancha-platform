"use client";

import { useEffect, useState } from "react";

import { playTiming, type PlayTiming } from "@/lib/playStatus";

import { useLang } from "./i18n";

function neLabel(t: PlayTiming): string {
  if (t.phase === "cancelled") return "रद्द";
  if (t.phase === "ended") return "सकियो";
  if (t.phase === "upcoming") return t.daysToOpen == null ? "मिति तय हुन बाँकी" : t.daysToOpen === 1 ? "भोलि सुरु" : `${t.daysToOpen} दिनमा सुरु`;
  const d = t.daysToClose;
  if (d == null) return "चलिरहेको";
  if (d === 0) return "आज अन्तिम शो";
  if (d === 1) return "भोलि अन्तिम शो";
  return d <= 7 ? `${d} दिन बाँकी` : `चलिरहेको · ${d} दिन बाँकी`;
}

type Props = { start_date: string | null; end_date: string | null; status?: string; className?: string };

const TONE: Record<PlayTiming["phase"], string> = {
  running: "bg-primary text-bg ring-primary",
  upcoming: "bg-black/60 text-white ring-white/20 backdrop-blur",
  ended: "bg-black/60 text-muted ring-white/10 backdrop-blur",
  cancelled: "bg-ticket text-white ring-ticket",
};

export function PlayStatusBadge({ start_date, end_date, status, className = "" }: Props) {
  // Build-time value first, then re-computed with the visitor's clock.
  const [t, setT] = useState(() => playTiming({ start_date, end_date, status }));
  useEffect(() => setT(playTiming({ start_date, end_date, status })), [start_date, end_date, status]);
  const { lang } = useLang();
  const urgent = t.phase === "running" && t.daysToClose != null && t.daysToClose <= 3;
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${
        urgent ? "bg-ticket text-white ring-ticket animate-pulse" : TONE[t.phase]
      } ${className}`}
    >
      {lang === "ne" ? neLabel(t) : t.label}
    </span>
  );
}
