"use client";

import { useState } from "react";

import { T } from "./i18n";

type Props = {
  title: string;
  /** Short lines that make the post: venue, dates, time, price. Empty ones are skipped. */
  lines: (string | null | undefined | false)[];
  /** Path on this site, e.g. /stage/abc/. Defaults to the current page. */
  path?: string;
  emoji?: string;
  className?: string;
};

/** One-tap share: the phone's own share sheet (Facebook, WhatsApp, Messenger, Instagram…), with a fallback menu on desktop. */
export function ShareButton({ title, lines, path, emoji = "🎭", className = "" }: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const build = () => {
    const url = path ? new URL(path, window.location.origin).toString() : window.location.href.split("#")[0];
    const body = [
      `${emoji} ${title}`,
      ...lines.filter(Boolean).map((l) => `• ${l}`),
      "",
      "Kasle kasle herne? 👀 Tag your plan partner! 🙌",
      "🎟 Details & tickets on Mancha 👇",
    ].join("\n");
    return { url, body };
  };

  const onShare = async () => {
    const { url, body } = build();
    if (navigator.share) {
      try {
        await navigator.share({ title, text: body, url });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    setOpen((o) => !o);
  };

  const go = (target: "facebook" | "whatsapp" | "x" | "copy") => {
    const { url, body } = build();
    const u = encodeURIComponent(url);
    const t = encodeURIComponent(body);
    if (target === "copy") {
      navigator.clipboard?.writeText(`${body}\n${url}`).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      });
      return;
    }
    const href =
      target === "facebook"
        ? `https://www.facebook.com/sharer/sharer.php?u=${u}&quote=${t}`
        : target === "whatsapp"
          ? `https://wa.me/?text=${encodeURIComponent(`${body}\n${url}`)}`
          : `https://twitter.com/intent/tweet?text=${t}&url=${u}`;
    window.open(href, "_blank", "noopener,noreferrer");
    setOpen(false);
  };

  const item = "flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-text hover:bg-white/10";

  return (
    <div className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={onShare}
        aria-label="Share"
        className="inline-flex items-center gap-2 rounded-full bg-white/5 px-4 py-2.5 text-sm font-semibold text-text ring-1 ring-white/15 transition hover:bg-white/10 active:scale-95"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
          <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
        </svg>
        <T k="btn.share" />
      </button>
      {open && (
        <div className="absolute left-0 z-30 mt-2 w-52 rounded-2xl bg-card p-1.5 shadow-2xl ring-1 ring-white/15">
          <button className={item} onClick={() => go("facebook")}>📘 Facebook</button>
          <button className={item} onClick={() => go("whatsapp")}>💬 WhatsApp</button>
          <button className={item} onClick={() => go("x")}>✖️ X / Twitter</button>
          <button className={item} onClick={() => go("copy")}>{copied ? "✅ Copied!" : "🔗 Copy post + link"}</button>
        </div>
      )}
    </div>
  );
}
