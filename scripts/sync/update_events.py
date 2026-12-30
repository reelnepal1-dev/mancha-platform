#!/usr/bin/env python3
"""
Mancha — events sync (concerts, festivals, exhibitions, expos, literature).

1. Upsert venues (by name + city) and events from data/events.json (match: title + start date).
2. Recompute status for every event from its dates: upcoming -> ongoing -> ended.
If migration 004 has not been run, new categories fall back to 'cultural'/'other'.

Env: SUPABASE_URL, SUPABASE_SECRET_KEY
"""
from __future__ import annotations

import json
import logging
import os
import sys
from datetime import datetime, timedelta
from pathlib import Path
from urllib.parse import urlparse
from zoneinfo import ZoneInfo

from supabase import create_client

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("mancha-events")

ROOT = Path(__file__).resolve().parents[2]
NPT = ZoneInfo("Asia/Kathmandu")
FALLBACK = {"exhibition": "cultural", "literature": "cultural", "book_fair": "cultural", "expo": "other"}
FIELDS = ["title_ne", "description", "performers", "organizer", "ends_at", "is_free",
          "price_min_npr", "price_max_npr", "poster_url", "booking_url"]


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


def parse(ts: str | None) -> datetime | None:
    return datetime.fromisoformat(ts) if ts else None


def status_for(start: datetime, end: datetime | None, now: datetime) -> str:
    end = end or (start + timedelta(hours=23, minutes=59) if start.hour == 0 and start.minute == 0 else start + timedelta(hours=4))
    if now > end:
        return "ended"
    if now >= start:
        return "ongoing"
    return "upcoming"


EVENT_KEYS = "id"


def main() -> None:
    global EVENT_KEYS
    sb = create_client(base_url(env("SUPABASE_URL")), env("SUPABASE_SECRET_KEY"))
    events = json.loads((ROOT / "data" / "events.json").read_text(encoding="utf-8"))["events"]
    now = datetime.now(NPT)
    venue_cache: dict[tuple[str, str], str] = {}
    try:  # migration 005: rows edited in admin are left alone
        sb.table("events").select("managed_by").limit(1).execute()
        EVENT_KEYS = "id,managed_by"
    except Exception:  # noqa: BLE001
        log.warning("migration 005 not run yet: admin edits are not protected from the sync")
    ok = 0

    for e in events:
        key = (e["venue"], e.get("city", "Kathmandu"))
        vid = venue_cache.get(key)
        if not vid:
            found = sb.table("venues").select("id").eq("name", key[0]).eq("city", key[1]).limit(1).execute().data
            if found:
                vid = found[0]["id"]
            else:
                vid = sb.table("venues").insert({"name": key[0], "city": key[1], "type": "event_space"}).execute().data[0]["id"]
            venue_cache[key] = vid

        start = parse(e["starts_at"])
        row = {k: e[k] for k in FIELDS if k in e}
        row.update({"title": e["title"], "venue_id": vid, "starts_at": e["starts_at"], "category": e.get("category", "other"),
                    "status": status_for(start, parse(e.get("ends_at")), now)})
        if row.get("is_free"):
            row["price_min_npr"] = row["price_max_npr"] = None

        day = start.date().isoformat()
        existing = (
            sb.table("events").select(EVENT_KEYS).eq("title", e["title"])
            .gte("starts_at", f"{day}T00:00:00+05:45").lte("starts_at", f"{day}T23:59:59+05:45").limit(1).execute().data
        )

        if existing and existing[0].get("managed_by") == "admin":
            log.info("Skip %s: edited in admin", e["title"])
            continue

        def write(r: dict) -> None:
            if existing:
                sb.table("events").update(r).eq("id", existing[0]["id"]).execute()
            else:
                sb.table("events").insert(r).execute()

        try:
            write(row)
        except Exception as ex:  # noqa: BLE001  (enum value missing before migration 004)
            if row["category"] in FALLBACK and "event_category" in str(ex):
                row["category"] = FALLBACK[row["category"]]
                write(row)
                log.warning("Category fallback for %s (run migration 004)", e["title"])
            else:
                log.error("Failed %s: %s", e["title"], ex)
                continue
        ok += 1

    # Listings removed on purpose (duplicates, wrong entries): delete the matching row (title + same day).
    for r in json.loads((ROOT / "data" / "events.json").read_text(encoding="utf-8")).get("retired", []):
        day = parse(r["starts_at"]).astimezone(NPT).date().isoformat()
        rows = (
            sb.table("events").select(EVENT_KEYS).eq("title", r["title"])
            .gte("starts_at", f"{day}T00:00:00+05:45").lte("starts_at", f"{day}T23:59:59+05:45").execute().data
        )
        for x in rows:
            if x.get("managed_by") == "admin":
                log.info("Keep retired %s: edited in admin", r["title"])
                continue
            try:
                sb.table("events").delete().eq("id", x["id"]).execute()
                log.info("Removed retired listing %s", r["title"])
            except Exception as ex:  # noqa: BLE001  (e.g. linked reviews): hide it instead
                sb.table("events").update({"status": "cancelled"}).eq("id", x["id"]).execute()
                log.warning("Could not delete %s (%s); marked cancelled", r["title"], ex)

    changed = 0
    for r in sb.table("events").select("id,status,starts_at,ends_at").neq("status", "cancelled").execute().data:
        new = status_for(parse(r["starts_at"]).astimezone(NPT), parse(r["ends_at"]), now)
        if new != r["status"]:
            sb.table("events").update({"status": new}).eq("id", r["id"]).execute()
            changed += 1
    log.info("Done: %d events upserted, %d statuses changed", ok, changed)


if __name__ == "__main__":
    main()
