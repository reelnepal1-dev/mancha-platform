"use client";

import { supabase } from "@/lib/supabase";

export type Stats = { post_avg: number | null; post_count: number; hype_avg: number | null; hype_count: number };
export type Mine = { post?: number; hype?: number };

const KEY = "mancha-device";

/** A random id kept on this phone, so each phone gets one rating per play (no login). */
export function deviceId(): string {
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }
  return id;
}

export async function loadStats(playId?: string): Promise<Record<string, Stats>> {
  if (!supabase) return {};
  const { data } = await supabase.rpc("play_rating_stats", playId ? { p_play: playId } : {});
  const out: Record<string, Stats> = {};
  for (const r of (data as (Stats & { play_id: string })[] | null) ?? []) {
    out[r.play_id] = { post_avg: r.post_avg === null ? null : Number(r.post_avg), post_count: Number(r.post_count), hype_avg: r.hype_avg === null ? null : Number(r.hype_avg), hype_count: Number(r.hype_count) };
  }
  return out;
}

export async function loadMine(): Promise<Record<string, Mine>> {
  if (!supabase) return {};
  const { data } = await supabase.rpc("my_play_ratings", { p_device: deviceId() });
  const out: Record<string, Mine> = {};
  for (const r of (data as { play_id: string; stars: number; is_pre_release: boolean }[] | null) ?? []) {
    out[r.play_id] = { ...out[r.play_id], [r.is_pre_release ? "hype" : "post"]: r.stars };
  }
  return out;
}

export async function ratePlay(playId: string, stars: number): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.rpc("rate_play", { p_play: playId, p_device: deviceId(), p_stars: stars });
  return !error;
}

/** Hype before opening day (Kathmandu date), post-show from opening day on. */
export function isHype(startDate: string | null | undefined): boolean {
  if (!startDate) return true;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(new Date());
  return startDate > today;
}
