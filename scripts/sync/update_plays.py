#!/usr/bin/env python3
"""
Mancha — theatre listings sync.

1. Upsert venues and plays from data/plays.json (match: title + venue).
   Only fields present in the JSON are written, so manual edits elsewhere survive.
2. Recompute every play's status from its dates in Asia/Kathmandu:
   upcoming (before start) -> running (start..end) -> ended (after end).
   'cancelled' is never touched.

Env: SUPABASE_URL, SUPABASE_SECRET_KEY
"""
from __future__ import annotations

import json
import logging
import os
import sys
from datetime import date, datetime
from pathlib import Path
from urllib.parse import urlparse
from zoneinfo import ZoneInfo

from supabase import create_client

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("mancha-plays")

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "data" / "plays.json"
PLAY_FIELDS = [
    "title_ne", "synopsis", "language", "genres", "director", "playwright", "theatre_group",
    "cast_members", "crew", "start_date", "end_date", "show_times", "duration_minutes",
    "poster_url", "booking_url",
]
VENUE_FIELDS = ["name_ne", "address", "district", "latitude", "longitude", "phone", "website_url", "booking_url", "image_url"]


def env(name: str) -> str:
    v = os.getenv(name, "").strip().strip('"').strip("'")
    if not v:
        log.error("Missing %s", name)
        sys.exit(1)
    return v


def base_url(raw: str) -> str:
    if "://" not in raw:
        raw = "https://" + raw
    p = urlparse(raw)
    return f"{p.scheme}://{p.netloc}"


def today_npt() -> date:
    return datetime.now(ZoneInfo("Asia/Kathmandu")).date()


def status_for(start: str | None, end: str | None, today: date) -> str:
    s = date.fromisoformat(start) if start else None
    e = date.fromisoformat(end) if end else None
    if e and today > e:
        return "ended"
    if s and today < s:
        return "upcoming"
    if s:
        return "running"
    return "upcoming"


PLAY_KEYS = "id"


def main() -> None:
    global PLAY_KEYS
    sb = create_client(base_url(env("SUPABASE_URL")), env("SUPABASE_SECRET_KEY"))
    data = json.loads(DATA.read_text(encoding="utf-8"))
    today = today_npt()

    try:  # migration 005: rows edited in admin are left alone
        sb.table("plays").select("managed_by").limit(1).execute()
        PLAY_KEYS = "id,managed_by"
    except Exception:  # noqa: BLE001
        log.warning("migration 005 not run yet: admin edits are not protected from the sync")

    # Does plays.crew exist yet (migration 003)?
    try:
        sb.table("plays").select("crew").limit(1).execute()
        has_crew = True
    except Exception:  # noqa: BLE001
        has_crew = False
        log.warning("plays.crew column missing; run supabase/migrations/003_play_crew.sql. Crew skipped.")

    venue_ids: dict[str, str] = {}
    for v in data.get("venues", []):
        row = {"name": v["name"], "city": v.get("city", "Kathmandu"), "type": v.get("type", "theatre")}
        row.update({k: v[k] for k in VENUE_FIELDS if k in v})
        res = sb.table("venues").upsert(row, on_conflict="name,city").execute()
        venue_ids[v["name"]] = res.data[0]["id"]

    ok = 0
    for p in data.get("plays", []):
        vid = venue_ids.get(p["venue"])
        if not vid:
            found = sb.table("venues").select("id").eq("name", p["venue"]).limit(1).execute().data
            if not found:
                log.error("Unknown venue %r for %r; add it to venues[]", p["venue"], p["title"])
                continue
            vid = found[0]["id"]
        row = {k: p[k] for k in PLAY_FIELDS if k in p and (has_crew or k != "crew")}
        row["venue_id"] = vid
        if p.get("status") == "cancelled":
            row["status"] = "cancelled"
        else:
            row["status"] = status_for(p.get("start_date"), p.get("end_date"), today)

        existing = (
            sb.table("plays").select(PLAY_KEYS).eq("title", p["title"]).eq("venue_id", vid).limit(1).execute().data
        )
        if existing and existing[0].get("managed_by") == "admin":
            log.info("Skip %s: edited in admin", p["title"])
            continue
        if existing:
            play_id = existing[0]["id"]
            sb.table("plays").update(row).eq("id", play_id).execute()
        else:
            row["title"] = p["title"]
            play_id = sb.table("plays").insert(row).execute().data[0]["id"]

        for i, t in enumerate(p.get("tiers", [])):
            sb.table("play_ticket_tiers").upsert(
                {"play_id": play_id, "tier_name": t["tier_name"], "price_npr": t["price_npr"],
                 "description": t.get("description"), "sort_order": t.get("sort_order", i)},
                on_conflict="play_id,tier_name",
            ).execute()
        if p.get("tiers"):
            # The JSON is the full price list: drop tiers that are no longer in it.
            keep = {t["tier_name"] for t in p["tiers"]}
            for old in sb.table("play_ticket_tiers").select("id,tier_name").eq("play_id", play_id).execute().data:
                if old["tier_name"] not in keep:
                    sb.table("play_ticket_tiers").delete().eq("id", old["id"]).execute()
        ok += 1
        log.info("Upserted %s (%s)", p["title"], row["status"])

    # Recompute status for every play in the DB, including ones not in the JSON.
    changed = 0
    for r in sb.table("plays").select("id,title,status,start_date,end_date").execute().data:
        if r["status"] == "cancelled":
            continue
        new = status_for(r["start_date"], r["end_date"], today)
        if new != r["status"]:
            sb.table("plays").update({"status": new}).eq("id", r["id"]).execute()
            changed += 1
            log.info("Status %s: %s -> %s", r["title"], r["status"], new)

    log.info("Done: %d plays upserted, %d statuses changed (today %s NPT)", ok, changed, today)


if __name__ == "__main__":
    main()
