"use client";

import { useEffect, useState } from "react";

import { sb } from "@/lib/supabaseBrowser";

import { T, useLang } from "./i18n";
import { Btn, Card, Field, inputCls } from "./admin/ui";

const KINDS = ["play", "event", "course", "book", "place", "product", "other"] as const;
const NUM = ["price_npr", "pages"];

export function SubmitForm({ onDone, compact }: { onDone?: () => void; compact?: boolean } = {}) {
  const { t } = useLang();
  const [f, setF] = useState<Record<string, string | boolean>>({ kind: "play" });
  const [state, setState] = useState<"idle" | "busy" | "ok" | "err">("idle");
  const [err, setErr] = useState("");
  useEffect(() => {
    const k = new URLSearchParams(window.location.search).get("type");
    if (k && (KINDS as readonly string[]).includes(k)) setF((x) => ({ ...x, kind: k }));
  }, []);
  const isBook = f.kind === "book";
  const isPlace = f.kind === "place";
  const isProduct = f.kind === "product";
  const set = (k: string, v: string | boolean) => setF((x) => ({ ...x, [k]: v }));
  const txt = (k: string, label: string, type = "text", wide = false) => (
    <Field label={label} wide={wide}>
      <input className={inputCls} type={type} value={String(f[k] ?? "")} onChange={(e) => set(k, e.target.value)} />
    </Field>
  );

  if (state === "ok")
    return (
      <Card className="space-y-2 text-center">
        <p className="text-4xl">🎉</p>
        <p className="text-xl font-bold"><T k="submit.thanks" /></p>
        <p className="text-sm text-muted"><T k="submit.thanksSub" /></p>
      </Card>
    );

  return (
    <div className="space-y-6">
      {!compact && <div className="animate-rise">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl"><T k={`submit.h1.${String(f.kind)}`} /></h1>
        <p className="mt-1 text-muted"><T k={isBook ? "submit.subBook" : isPlace ? "submit.subPlace" : isProduct ? "submit.subProduct" : "submit.sub"} /></p>
      </div>}
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!String(f.title ?? "").trim() || !String(f.contact_phone ?? f.contact_email ?? "").trim()) {
          setErr(t("submit.required"));
          return setState("err");
        }
        setState("busy");
        const row = Object.fromEntries(
          Object.entries(f).map(([k, v]) => [k, v === "" ? null : NUM.includes(k) ? parseInt(String(v).replace(/[^0-9]/g, ""), 10) || null : v]),
        );
        const { error } = await sb()!.from("submissions").insert(row);
        if (error) {
          setErr(error.message);
          return setState("err");
        }
        setState("ok");
        onDone?.();
      }}
    >
      <div className="flex flex-wrap gap-2">
        {KINDS.map((k) => (
          <button type="button" key={k} onClick={() => set("kind", k)} className={`rounded-full px-4 py-2 text-sm font-semibold ${f.kind === k ? "bg-primary text-bg" : "glass text-muted"}`}>
            <T k={`submit.kind.${k}`} />
          </button>
        ))}
      </div>
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          {isPlace ? (
            <>
              {txt("title", t("submit.placeName") + " *", "text", true)}
              {txt("venue", t("submit.address"))}
              {txt("city", t("submit.city"))}
              {txt("show_times", t("submit.hours"))}
              {txt("price_text", t("submit.seatFee"))}
              {txt("booking_url", t("submit.placeLink"), "url", true)}
            </>
          ) : isProduct ? (
            <>
              {txt("title", t("submit.productName") + " *", "text", true)}
              {txt("organizer", t("submit.seller"))}
              {txt("genre", t("submit.category"))}
              {txt("price_npr", t("submit.bookPrice"), "number")}
              {txt("city", t("submit.city"))}
              {txt("booking_url", t("submit.placeLink"), "url")}
            </>
          ) : isBook ? (
            <>
              {txt("title", t("submit.bookTitle") + " *", "text", true)}
              {txt("author", t("submit.author"))}
              {txt("publisher", t("submit.publisher"))}
              <Field label={t("submit.bookLang")}>
                <select className={inputCls} value={String(f.book_language ?? "")} onChange={(e) => set("book_language", e.target.value)}>
                  <option value="">—</option>
                  <option value="ne">नेपाली</option>
                  <option value="en">English</option>
                  <option value="both">नेपाली + English</option>
                  <option value="other">Other</option>
                </select>
              </Field>
              {txt("genre", t("submit.genre"))}
              {txt("price_npr", t("submit.bookPrice"), "number")}
              {txt("pages", t("submit.pages"), "number")}
              {txt("isbn", t("submit.isbn"), "text", true)}
            </>
          ) : (
            <>
              {txt("title", t("submit.title") + " *", "text", true)}
              {txt("organizer", t("submit.organizer"))}
              {txt("venue", t("submit.venue"))}
              {txt("city", t("submit.city"))}
              {txt("show_times", t("submit.times"))}
              {txt("start_date", t("submit.start"), "date")}
              {txt("end_date", t("submit.end"), "date")}
              {txt("price_text", t("submit.price"))}
              {txt("booking_url", t("submit.booking"), "url")}
            </>
          )}
          <Field label={t(isBook ? "submit.about" : isPlace ? "submit.placeAbout" : isProduct ? "submit.productAbout" : "submit.details")} wide>
            <textarea rows={4} className={inputCls} value={String(f.details ?? "")} onChange={(e) => set("details", e.target.value)} />
          </Field>
          {txt("contact_name", t("submit.contactName"))}
          {txt("contact_phone", t("submit.phone") + " *", "tel")}
          {txt("contact_email", t("submit.email"), "email", true)}
        </div>
      </Card>
      <p className="glass rounded-2xl p-4 text-sm text-muted"><T k={isBook ? "submit.photoNoteBook" : "submit.photoNote"} /></p>
      <button type="button" onClick={() => set("wants_featured", !f.wants_featured)} className={`flex w-full items-center gap-3 rounded-2xl p-4 text-left ring-1 ${f.wants_featured ? "bg-brand/20 ring-ticket/50" : "glass"}`}>
        <span className="text-2xl">★</span>
        <span className="flex-1">
          <span className="block font-semibold"><T k={isBook ? "submit.featuredBook" : "submit.featured"} /></span>
          <span className="block text-xs text-muted"><T k="submit.featuredSub" /></span>
        </span>
        <span className={`h-5 w-9 rounded-full p-0.5 ${f.wants_featured ? "bg-primary" : "bg-white/15"}`}>
          <span className={`block h-4 w-4 rounded-full bg-white transition ${f.wants_featured ? "translate-x-4" : ""}`} />
        </span>
      </button>
      {state === "err" && <p className="text-sm text-ticket">{err}</p>}
      <Btn tone="brand" type="submit" disabled={state === "busy"} className="w-full py-3 text-base">
        {state === "busy" ? "…" : <T k="submit.send" />}
      </Btn>
    </form>
    </div>
  );
}
