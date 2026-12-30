"use client";

import { useEffect, useState } from "react";

import { sb } from "@/lib/supabaseBrowser";

import { T, useLang } from "./i18n";

import { Btn, Card, Field, inputCls } from "./admin/ui";

const TOPICS = ["show", "report", "partner", "featured", "listing", "course", "advertise", "other"];

/** /contact/: questions reach Mancha's Admin → Queries. No email address is shown publicly. */
export function ContactForm() {
  const { t } = useLang();
  const [topic, setTopic] = useState("show");
  const [about, setAbout] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "ok">("idle");
  const [err, setErr] = useState("");
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("topic");
    if (q && TOPICS.includes(q)) setTopic(q);
    setAbout(new URLSearchParams(window.location.search).get("about") ?? "");
  }, []);

  if (state === "ok")
    return (
      <Card className="space-y-2 text-center">
        <p className="text-4xl">🙏</p>
        <p className="text-xl font-bold"><T k="contact.thanks" /></p>
        <p className="text-sm text-muted"><T k="contact.thanksSub" /></p>
      </Card>
    );

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const phone = String(f.get("phone") ?? "").trim(), email = String(f.get("email") ?? "").trim();
        if (!phone && !email) return setErr(t("contact.needContact"));
        const client = sb();
        if (!client) return setErr(t("contact.unavailable"));
        setState("busy"); setErr("");
        const { error } = await client.rpc("submit_query", {
          p_topic: topic, p_name: String(f.get("name") ?? ""), p_phone: phone, p_email: email,
          p_org: String(f.get("org") ?? ""), p_message: String(f.get("message") ?? ""), p_page: about,
        });
        if (error) { setState("idle"); return setErr(error.message.includes("too many") ? t("contact.tooMany") : t("contact.error")); }
        setState("ok");
      }}
    >
      <div className="flex flex-wrap gap-2">
        {TOPICS.map((k) => (
          <button type="button" key={k} onClick={() => setTopic(k)} className={`rounded-full px-4 py-2 text-sm font-semibold ${topic === k ? "bg-primary text-bg" : "glass text-muted"}`}><T k={`contact.t.${k}`} /></button>
        ))}
      </div>
      {about && <p className="text-sm text-muted"><T k="contact.about" />: <b className="text-text">{about}</b></p>}
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("contact.name")}><input name="name" required minLength={2} maxLength={80} className={inputCls} /></Field>
          <Field label={t("contact.org")}><input name="org" maxLength={120} className={inputCls} /></Field>
          <Field label={t("contact.phone")}><input name="phone" inputMode="tel" pattern="[0-9+ -]{7,20}" className={inputCls} /></Field>
          <Field label={t("contact.email")}><input name="email" type="email" maxLength={120} className={inputCls} /></Field>
          <Field label={t("contact.message")} wide><textarea name="message" required minLength={5} maxLength={2000} rows={5} className={inputCls} /></Field>
        </div>
      </Card>
      {err && <p className="text-sm text-ticket">{err}</p>}
      <Btn type="submit" tone="primary" disabled={state === "busy"}>{state === "busy" ? t("contact.sending") : t("contact.send")}</Btn>
    </form>
  );
}
