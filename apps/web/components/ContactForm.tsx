"use client";

import { useEffect, useState } from "react";

import { sb } from "@/lib/supabaseBrowser";

import { Btn, Card, Field, inputCls } from "./admin/ui";

const TOPICS: [string, string][] = [
  ["show", "Question about a show"], ["report", "Report wrong info"], ["partner", "Become a partner"], ["featured", "Featured listing"], ["listing", "My show or event"],
  ["course", "Acting class / course"], ["advertise", "Advertising / sponsorship"], ["other", "Something else"],
];

/** /contact/: questions reach Mancha's Admin → Queries. No email address is shown publicly. */
export function ContactForm() {
  const [topic, setTopic] = useState("show");
  const [about, setAbout] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "ok">("idle");
  const [err, setErr] = useState("");
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("topic");
    if (t && TOPICS.some(([k]) => k === t)) setTopic(t);
    setAbout(new URLSearchParams(window.location.search).get("about") ?? "");
  }, []);

  if (state === "ok")
    return (
      <Card className="space-y-2 text-center">
        <p className="text-4xl">🙏</p>
        <p className="text-xl font-bold">Thank you! We got your message.</p>
        <p className="text-sm text-muted">Mancha will reply to you by phone or email soon.</p>
      </Card>
    );

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const phone = String(f.get("phone") ?? "").trim(), email = String(f.get("email") ?? "").trim();
        if (!phone && !email) return setErr("Please give a phone number or an email so we can reply.");
        const client = sb();
        if (!client) return setErr("Sending is not available right now.");
        setState("busy"); setErr("");
        const { error } = await client.rpc("submit_query", {
          p_topic: topic, p_name: String(f.get("name") ?? ""), p_phone: phone, p_email: email,
          p_org: String(f.get("org") ?? ""), p_message: String(f.get("message") ?? ""), p_page: about,
        });
        if (error) { setState("idle"); return setErr(error.message.includes("too many") ? "You have sent several messages today. We will reply soon." : "Please check your details and try again."); }
        setState("ok");
      }}
    >
      <div className="flex flex-wrap gap-2">
        {TOPICS.map(([k, label]) => (
          <button type="button" key={k} onClick={() => setTopic(k)} className={`rounded-full px-4 py-2 text-sm font-semibold ${topic === k ? "bg-primary text-bg" : "glass text-muted"}`}>{label}</button>
        ))}
      </div>
      {about && <p className="text-sm text-muted">About: <b className="text-text">{about}</b></p>}
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Your name *"><input name="name" required minLength={2} maxLength={80} className={inputCls} /></Field>
          <Field label="Organisation (optional)"><input name="org" maxLength={120} className={inputCls} /></Field>
          <Field label="Phone"><input name="phone" inputMode="tel" pattern="[0-9+ -]{7,20}" className={inputCls} /></Field>
          <Field label="Email"><input name="email" type="email" maxLength={120} className={inputCls} /></Field>
          <Field label="Your message *" wide><textarea name="message" required minLength={5} maxLength={2000} rows={5} className={inputCls} /></Field>
        </div>
      </Card>
      {err && <p className="text-sm text-ticket">{err}</p>}
      <Btn type="submit" tone="primary" disabled={state === "busy"}>{state === "busy" ? "Sending…" : "Send message"}</Btn>
    </form>
  );
}
