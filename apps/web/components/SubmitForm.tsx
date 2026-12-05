"use client";

import { useState } from "react";

import { sb } from "@/lib/supabaseBrowser";

import { T, useLang } from "./i18n";
import { Btn, Card, Field, inputCls } from "./admin/ui";

const KINDS = ["play", "event", "course", "other"] as const;

export function SubmitForm() {
  const { t } = useLang();
  const [f, setF] = useState<Record<string, string | boolean>>({ kind: "play" });
  const [state, setState] = useState<"idle" | "busy" | "ok" | "err">("idle");
  const [err, setErr] = useState("");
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
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!String(f.title ?? "").trim() || !String(f.contact_phone ?? f.contact_email ?? "").trim()) {
          setErr(t("submit.required"));
          return setState("err");
        }
        setState("busy");
        const row = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v === "" ? null : v]));
        const { error } = await sb()!.from("submissions").insert(row);
        if (error) {
          setErr(error.message);
          return setState("err");
        }
        setState("ok");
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
          {txt("title", t("submit.title") + " *", "text", true)}
          {txt("organizer", t("submit.organizer"))}
          {txt("venue", t("submit.venue"))}
          {txt("city", t("submit.city"))}
          {txt("show_times", t("submit.times"))}
          {txt("start_date", t("submit.start"), "date")}
          {txt("end_date", t("submit.end"), "date")}
          {txt("price_text", t("submit.price"))}
          {txt("booking_url", t("submit.booking"), "url")}
          {txt("poster_url", t("submit.poster"), "url", true)}
          <Field label={t("submit.details")} wide>
            <textarea rows={4} className={inputCls} value={String(f.details ?? "")} onChange={(e) => set("details", e.target.value)} />
          </Field>
          {txt("contact_name", t("submit.contactName"))}
          {txt("contact_phone", t("submit.phone") + " *", "tel")}
          {txt("contact_email", t("submit.email"), "email", true)}
        </div>
      </Card>
      <button type="button" onClick={() => set("wants_featured", !f.wants_featured)} className={`flex w-full items-center gap-3 rounded-2xl p-4 text-left ring-1 ${f.wants_featured ? "bg-brand/20 ring-ticket/50" : "glass"}`}>
        <span className="text-2xl">★</span>
        <span className="flex-1">
          <span className="block font-semibold"><T k="submit.featured" /></span>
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
  );
}
