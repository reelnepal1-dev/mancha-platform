#!/usr/bin/env python3
"""
Mancha — automatic finder for new events and theatre shows.

Reads the public event listings on katajaam.com (schema.org Event data), and adds anything
Mancha does not have yet:
  * theatre shows (venue is a theatre)  -> public.plays  (one row per play, dates grouped)
  * everything else                     -> public.events
Rows it creates carry managed_by='auto'. Editing a row in admin turns it into 'admin', and
the finder never touches it again. Existing rows are only matched, never overwritten
(except extending a play's end_date when new show dates appear).

Env: SUPABASE_URL, SUPABASE_SECRET_KEY.  DRY_RUN=1 prints what it would add.
"""
from __future__ import annotations

import json
import logging
import os
import re
import sys
import urllib.request
from collections import defaultdict
from datetime import datetime, timedelta
from pathlib import Path
from urllib.parse import parse_qs, urlparse

sys.path.insert(0, str(Path(__file__).resolve().parent))
from update_events import NPT, base_url, env, status_for  # noqa: E402

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("mancha-discover")

PAGES = ["nepal", "this-week", "concerts", "comedy", "festivals", "tech-meetups", "this-weekend"]
UA = {"User-Agent": "Mozilla/5.0 (compatible; ManchaBot/1.0; +https://mancha-platform.pages.dev)"}
THEATRE = re.compile(r"theat(re|er)|natakghar|rangamanch|sarwanam|shilpee|actors'? studio|kausi theatre", re.I)
CATS = [
    ("comedy", r"comedy|stand-?up|open mic"),
    ("workshop", r"workshop|class|masterclass|bootcamp|training"),
    ("exhibition", r"exhibition|art show|gallery|photo show"),
    ("literature", r"literature|lit fest|book launch|poetry|kavita"),
    ("book_fair", r"book fair"),
    ("sports", r"football|cricket|marathon|ufc|futsal|match|tournament|\brun\b|race"),
    ("expo", r"expo|trade fair|meetup|summit|conference|hackathon|ctf"),
    ("festival", r"festival|fest\b|carnival|mela|jatra"),
    ("concert", r"live|concert|band|dj|music|gig|night|tour|unplugged|acoustic|ghazal"),
]


def fetch(page: str) -> list[dict]:
    req = urllib.request.Request(f"https://katajaam.com/events/{page}", headers=UA)
    html = urllib.request.urlopen(req, timeout=40).read().decode("utf-8", "replace")
    out = []
    for block in re.findall(r'<script type="application/ld\+json"[^>]*>(.*?)</script>', html, re.S):
        try:
            d = json.loads(block)
        except json.JSONDecodeError:
            continue
        if isinstance(d, dict) and d.get("@type") == "ItemList":
            out += [it.get("item", {}) for it in d.get("itemListElement", [])]
    return [e for e in out if e.get("@type") == "Event" and e.get("url") and e.get("startDate")]


def when(s: str | None) -> datetime | None:
    if not s:
        return None
    s = s.strip()
    if len(s) == 10:  # date only -> whole day
        return datetime.fromisoformat(s).replace(tzinfo=NPT)
    d = datetime.fromisoformat(s.replace("Z", "+00:00"))
    return d if d.tzinfo else d.replace(tzinfo=NPT)


def image(e: dict) -> str | None:
    img = e.get("image")
    img = img[0] if isinstance(img, list) and img else img if isinstance(img, str) else None
    if img and "/_next/image" in img:
        img = parse_qs(urlparse(img).query).get("url", [img])[0]
    return img


def place(e: dict) -> tuple[str, str]:
    loc = e.get("location") or {}
    city = ((loc.get("address") or {}).get("addressLocality") or "Kathmandu").strip()
    name = re.sub(r",\s*Nepal$", "", (loc.get("name") or "").strip())
    name = re.sub(rf",\s*{re.escape(city)}$", "", name, flags=re.I).strip() or city
    return name[:120], city


def norm(t: str) -> str:
    t = re.sub(r"\(.*?\)", " ", t.lower())
    return re.sub(r"[^a-z0-9\u0900-\u097f]+", " ", t).strip()


def words(t: str) -> set[str]:
    return {w for w in norm(t).split() if len(w) > 2 and w not in {"the", "and", "with", "live", "new", "year", "eve", "nepal"}}


def similar(a: str, b: str) -> bool:
    na, nb = norm(a), norm(b)
    if na and (na in nb or nb in na):
        return True
    wa, wb = words(a), words(b)
    return bool(wa and wb) and len(wa & wb) / min(len(wa), len(wb)) >= 0.7


def category(e: dict) -> str:
    text = f"{e.get('name', '')} {e.get('description', '')[:200]}"
    for cat, rx in CATS:
        if re.search(rx, text, re.I):
            return cat
    return "other"


def clean_title(name: str, venue: str) -> str:
    """Drops a trailing ' at <venue>' that repeats the venue card."""
    m = re.match(r"(.+?) at (.+)$", name)
    if m and len(m.group(1)) > 8 and words(m.group(2)) & words(venue):
        return m.group(1).rstrip(" ,:-")
    return name


def play_title(name: str) -> str:
    t = re.split(r":| at | - ", name, maxsplit=1)[0].strip()
    return t or name


def main() -> None:
    dry = os.getenv("DRY_RUN") == "1"
    seen: dict[str, dict] = {}
    for p in PAGES:
        try:
            for e in fetch(p):
                seen.setdefault(e["url"], e)
        except Exception as ex:  # noqa: BLE001
            log.warning("katajaam %s: %s", p, ex)
    now = datetime.now(NPT)
    items = []
    for e in seen.values():
        start, end = when(e["startDate"]), when(e.get("endDate"))
        if not start or (e.get("eventStatus") or "").endswith(("Cancelled", "Postponed")):
            continue
        if end and end < start:
            end = None
        if status_for(start, end, now) == "ended" or start > now + timedelta(days=60):
            continue
        items.append((e, start, end))
    log.info("katajaam: %d listings, %d current or upcoming", len(seen), len(items))
    if not items:
        return

    sb = None if dry else create(env("SUPABASE_URL"), env("SUPABASE_SECRET_KEY"))
    since = (now - timedelta(days=2)).isoformat()
    have_e = [] if dry else sb.table("events").select("id,title,starts_at,booking_url").gte("starts_at", since).limit(5000).execute().data
    have_p = [] if dry else sb.table("plays").select("*").neq("status", "cancelled").limit(2000).execute().data
    urls = {r.get("booking_url") for r in have_e if r.get("booking_url")}
    venues: dict[tuple[str, str], str] = {}

    def venue_id(name: str, city: str) -> str | None:
        if dry:
            return None
        if (name, city) not in venues:
            f = sb.table("venues").select("id").ilike("name", name).eq("city", city).limit(1).execute().data
            vtype = "theatre" if THEATRE.search(name) else "event_space"
            venues[(name, city)] = f[0]["id"] if f else sb.table("venues").insert({"name": name, "city": city, "type": vtype}).execute().data[0]["id"]
        return venues[(name, city)]

    shows: dict[tuple[str, str, str], list] = defaultdict(list)
    added = 0
    for e, start, end in items:
        vname, city = place(e)
        offer = e.get("offers") or {}
        book = offer.get("url") or e["url"]
        if THEATRE.search(vname) and category(e) not in ("concert", "comedy", "workshop"):
            shows[(play_title(e["name"]), vname, city)].append((e, start, book))
            continue
        day = start.astimezone(NPT).date()
        if e["url"] in urls or book in urls or any(
            similar(r["title"], e["name"]) and when(r["starts_at"]).astimezone(NPT).date() == day for r in have_e
        ):
            continue
        free = bool(e.get("isAccessibleForFree"))
        price = offer.get("price")
        row = {
            "title": clean_title(e["name"], vname)[:200], "category": category(e), "description": (e.get("description") or "")[:600] or None,
            "starts_at": start.isoformat(), "ends_at": end.isoformat() if end else None, "is_free": free,
            "price_min_npr": None if free or not price else int(float(price)),
            "poster_url": image(e), "booking_url": book, "status": status_for(start, end, now), "managed_by": "auto",
        }
        if (o := e.get("organizer")) and isinstance(o, dict) and o.get("name"):
            row["organizer"] = o["name"][:120]
        if dry:
            log.info("NEW EVENT %s | %s | %s | %s", start.isoformat(), row["category"], vname, row["title"])
        else:
            row["venue_id"] = venue_id(vname, city)
            try:
                sb.table("events").insert(row).execute()
            except Exception as ex:  # noqa: BLE001  (old enum without a category)
                if "event_category" in str(ex):
                    row["category"] = "other" if row["category"] in ("expo", "book_fair") else "cultural"
                    sb.table("events").insert(row).execute()
                else:
                    log.error("insert %s: %s", row["title"], ex)
                    continue
        have_e.append({"title": row["title"], "starts_at": row["starts_at"], "booking_url": book})
        urls |= {e["url"], book}
        added += 1

    new_plays = 0
    for (title, vname, city), runs in shows.items():
        runs.sort(key=lambda r: r[1])
        first, last = runs[0][1].astimezone(NPT).date(), runs[-1][1].astimezone(NPT).date()
        times = sorted({r[1].astimezone(NPT).strftime("%-I:%M %p") for r in runs if (r[1].hour, r[1].minute) != (0, 0)})
        match = next((p for p in have_p if similar(p["title"], title) or (p.get("title_ne") and p["title_ne"] in runs[0][0]["name"])), None)
        if match:
            end = match.get("end_date")
            if match.get("managed_by") != "admin" and (not end or str(last) > end) and not dry:
                sb.table("plays").update({"end_date": str(last), "status": "running" if str(first) <= str(now.date()) else match["status"]}).eq("id", match["id"]).execute()
                log.info("Extended %s to %s", match["title"], last)
            continue
        e = runs[0][0]
        ne = re.search(r"\(([\u0900-\u097f\s]+)\)", e["name"])
        row = {
            "title": re.sub(r"\s*\([\u0900-\u097f\s]+\)", "", title)[:200], "title_ne": ne.group(1).strip() if ne else None,
            "start_date": str(first), "end_date": str(last), "show_times": ", ".join(times) or None,
            "poster_url": image(e), "booking_url": runs[0][2],
            "status": "running" if first <= now.date() else "upcoming", "managed_by": "auto",
        }
        if dry:
            log.info("NEW PLAY %s to %s | %s | %s | %s", first, last, row["show_times"], vname, row["title"])
        else:
            row["venue_id"] = venue_id(vname, city)
            try:
                sb.table("plays").insert(row).execute()
            except Exception as ex:  # noqa: BLE001
                log.error("insert play %s: %s", row["title"], ex)
                continue
        have_p.append({**row, "id": None})
        new_plays += 1
    log.info("Done: %d new events, %d new plays", added, new_plays)


def create(url: str, key: str):
    from supabase import create_client
    return create_client(base_url(url), key)


if __name__ == "__main__":
    main()
