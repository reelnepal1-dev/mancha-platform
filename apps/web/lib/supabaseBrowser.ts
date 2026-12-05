"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

/** Browser client with a persisted session, for /admin and /submit. Uses the public anon key; RLS guards writes. */
export function sb(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  if (!client) client = createClient(url.replace(/\/rest\/v1\/?$/, "").replace(/\/$/, ""), key, { auth: { persistSession: true, storageKey: "mancha-admin" } });
  return client;
}
