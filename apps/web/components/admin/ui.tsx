"use client";

import type { ReactNode } from "react";

export const inputCls =
  "w-full rounded-xl bg-white/5 px-3 py-2.5 text-sm text-text ring-1 ring-white/10 placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-primary";

export function Field({ label, hint, children, wide }: { label: string; hint?: string; children: ReactNode; wide?: boolean }) {
  return (
    <label className={`block space-y-1.5 ${wide ? "sm:col-span-2" : ""}`}>
      <span className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-muted/70">{hint}</span>}
    </label>
  );
}

type BtnProps = { children: ReactNode; onClick?: () => void; tone?: "primary" | "brand" | "ghost" | "danger"; type?: "button" | "submit"; disabled?: boolean; className?: string };
export function Btn({ children, onClick, tone = "ghost", type = "button", disabled, className = "" }: BtnProps) {
  const t = {
    primary: "bg-primary text-bg",
    brand: "bg-brand text-white shadow-lg shadow-ticket/25",
    ghost: "bg-white/5 text-text ring-1 ring-white/10 hover:bg-white/10",
    danger: "bg-ticket/15 text-ticket ring-1 ring-ticket/30 hover:bg-ticket/25",
  }[tone];
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`rounded-xl px-4 py-2 text-sm font-semibold transition active:scale-95 disabled:opacity-50 ${t} ${className}`}>
      {children}
    </button>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`glass rounded-2xl p-4 sm:p-5 ${className}`}>{children}</div>;
}

export function Pill({ children, tone = "muted" }: { children: ReactNode; tone?: "muted" | "lime" | "pink" | "violet" }) {
  const t = { muted: "bg-white/5 text-muted", lime: "bg-primary/15 text-primary", pink: "bg-ticket/15 text-ticket", violet: "bg-violet/20 text-violet-200" }[tone];
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${t}`}>{children}</span>;
}

/** datetime-local value (Kathmandu wall clock) <-> ISO timestamptz */
export const toLocalNPT = (iso: string | null | undefined) =>
  iso ? new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kathmandu", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(iso)).replace(" ", "T") : "";
export const fromLocalNPT = (v: string) => (v ? `${v}:00+05:45` : null);
