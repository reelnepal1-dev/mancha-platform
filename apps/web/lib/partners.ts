import raw from "@/data/partners.json";

import type { EventItem, Play } from "./types";

export type PartnerType = "cafe" | "bookstore" | "community" | "theatre_group";

export type Partner = {
  slug: string;
  name: string;
  name_ne: string | null;
  type: PartnerType;
  blurb: string | null;
  blurb_ne: string | null;
  address: string | null;
  area: string | null;
  latitude: number | null;
  longitude: number | null;
  hours: string | null;
  phone: string | null;
  website_url: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  image_url: string | null;
  since: string | null;
  active: boolean;
};

export const PARTNER_TYPES: PartnerType[] = ["cafe", "bookstore", "community", "theatre_group"];

/** QR stands always point at the live Pages domain. */
export const QR_BASE = "https://mancha-platform.pages.dev/";
export const qrTarget = (slug: string) => `${QR_BASE}?ref=${encodeURIComponent(slug)}`;

/** Static params placeholder so the export builds while no partner exists yet. */
export const PARTNER_PLACEHOLDER = "_";

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,59}$/;

/** Every partner in data/partners.json with a valid slug (active or not). */
export function getAllPartners(): Partner[] {
  const list = ((raw as unknown as { partners?: Partner[] }).partners ?? []) as Partner[];
  return list.filter((p) => p && typeof p.slug === "string" && SLUG_RE.test(p.slug) && PARTNER_TYPES.includes(p.type));
}

export function getPartners(): Partner[] {
  return getAllPartners().filter((p) => p.active);
}

export function getPartner(slug: string): Partner | null {
  return getPartners().find((p) => p.slug === slug) ?? null;
}

export function partnerMapUrl(p: Partner): string {
  const q = p.latitude != null && p.longitude != null ? `${p.latitude},${p.longitude}` : [p.name, p.address, p.area, "Nepal"].filter(Boolean).join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

const norm = (s: string | null | undefined) => (s ?? "").toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, "");

/** A venue "matches" a partner when one name contains the other (punctuation/case ignored). */
export function venueMatches(p: Partner, venueName: string | null | undefined): boolean {
  const a = norm(p.name);
  const b = norm(venueName);
  if (a.length < 4 || b.length < 4) return a.length > 0 && a === b;
  return a.includes(b) || b.includes(a);
}

export function partnerListings(p: Partner, plays: Play[], events: EventItem[]) {
  return {
    plays: plays.filter((x) => venueMatches(p, x.venue?.name) || (p.type === "theatre_group" && venueMatches(p, x.theatre_group))),
    events: events.filter((x) => venueMatches(p, x.venue?.name) || (p.type === "theatre_group" && venueMatches(p, x.organizer))),
  };
}
