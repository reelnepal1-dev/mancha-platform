"use client";

import { useEffect, useState } from "react";

import { sb } from "@/lib/supabaseBrowser";

import { useLang } from "./i18n";

type S = "hidden" | "off" | "busy" | "on" | "blocked";

function keyBytes(b64: string): Uint8Array<ArrayBuffer> {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

/** Bell in the header: one tap subscribes this phone/browser to "new on Mancha" alerts. */
export function NotifyBell() {
  const { lang, t } = useLang();
  const [s, setS] = useState<S>("hidden");
  const [pub, setPub] = useState<string | null>(null);

  useEffect(() => {
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
    sb()
      ?.from("public_settings")
      .select("value")
      .eq("key", "vapid_public")
      .maybeSingle()
      .then(async ({ data }) => {
        if (!data?.value) return;
        setPub(data.value);
        if (Notification.permission === "denied") return setS("blocked");
        const reg = await navigator.serviceWorker.ready;
        const sub = await reg.pushManager.getSubscription();
        setS(sub && Notification.permission === "granted" ? "on" : "off");
      });
  }, []);

  if (s === "hidden") return null;

  const subscribe = async () => {
    if (!pub || s === "on" || s === "busy") return;
    setS("busy");
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") return setS(perm === "denied" ? "blocked" : "off");
      const reg = await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(pub) }));
      const j = sub.toJSON();
      const { error } = await sb()!
        .from("push_subscriptions")
        .upsert({ endpoint: j.endpoint, p256dh: j.keys?.p256dh, auth: j.keys?.auth, lang }, { onConflict: "endpoint", ignoreDuplicates: true });
      if (error) throw error;
      setS("on");
    } catch {
      setS("off");
    }
  };

  const label = s === "on" ? t("notify.on") : s === "blocked" ? t("notify.blocked") : t("notify.off");
  return (
    <button
      type="button"
      onClick={subscribe}
      title={label}
      aria-label={label}
      className={`relative grid h-9 w-9 place-items-center rounded-xl ring-1 transition ${s === "on" ? "bg-primary/15 text-primary ring-primary/30" : "bg-white/5 text-muted ring-white/10 hover:text-text"}`}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`h-[18px] w-[18px] ${s === "busy" ? "animate-pulse" : ""}`}>
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      </svg>
      {s === "off" && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-ticket" />}
    </button>
  );
}
