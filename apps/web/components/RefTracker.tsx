"use client";

import { useEffect } from "react";

import { deviceId } from "@/lib/ratings";
import { supabase } from "@/lib/supabase";

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,59}$/;

/** Logs one partner visit when the page is opened with ?ref=<slug> (QR stands). Fails silently. */
export function RefTracker() {
  useEffect(() => {
    try {
      const ref = new URLSearchParams(window.location.search).get("ref")?.trim().toLowerCase();
      if (!ref || !SLUG_RE.test(ref)) return;
      sessionStorage.setItem("mancha-ref", ref);
      const once = `mancha-ref-logged:${ref}`;
      if (sessionStorage.getItem(once) || !supabase) return;
      sessionStorage.setItem(once, "1");
      let device: string | null = null;
      try {
        device = deviceId();
      } catch {
        device = null;
      }
      supabase
        .rpc("log_partner_visit", { p_slug: ref, p_device: device, p_path: window.location.pathname })
        .then(
          () => {},
          () => {},
        );
    } catch {
      /* storage blocked or migration 008 not run yet: ignore */
    }
  }, []);
  return null;
}
