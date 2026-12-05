"""Send a push notification to every Mancha subscriber when something new is published.

Runs from GitHub Actions every ~15 min. Env: SUPABASE_URL, SUPABASE_SECRET_KEY (already used by the sync).
- First run creates the VAPID key pair itself: private key in admin_settings (admin-only),
  public key in public_settings (the site reads it to subscribe). Nothing to paste.
- Finds published plays/events/books with notified_at null, announces them, marks them notified.
- Removes subscriptions the push service says are gone (404/410).
"""

from __future__ import annotations

import base64
import json
import logging
import os
import sys
from datetime import datetime, timezone
from urllib.parse import urlparse

import requests
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import ec
from pywebpush import WebPushException, webpush

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("notify")

SITE = "https://mancha-platform.pages.dev"
CONTACT = "mailto:reelnepal1@gmail.com"
MAX_SINGLE = 3  # more new items than this in one run -> one summary notification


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


REST = base_url(env("SUPABASE_URL")) + "/rest/v1"
KEY = env("SUPABASE_SECRET_KEY")
H = {"apikey": KEY, "Authorization": f"Bearer {KEY}", "Content-Type": "application/json"}


def get(path: str, **params) -> list[dict]:
    r = requests.get(f"{REST}/{path}", headers=H, params=params, timeout=30)
    if r.status_code >= 400:
        raise RuntimeError(f"GET {path}: {r.status_code} {r.text[:200]}")
    return r.json()


def upsert(table: str, row: dict) -> None:
    r = requests.post(f"{REST}/{table}", headers={**H, "Prefer": "resolution=merge-duplicates"}, data=json.dumps(row), timeout=30)
    if r.status_code >= 400:
        raise RuntimeError(f"upsert {table}: {r.status_code} {r.text[:200]}")


def b64u(b: bytes) -> str:
    return base64.urlsafe_b64encode(b).rstrip(b"=").decode()


def vapid_keys() -> str:
    """Return the base64url raw private key, creating and storing the pair on first run."""
    rows = get("admin_settings", key="eq.vapid_private", select="value")
    pub = get("public_settings", key="eq.vapid_public", select="value")
    if rows and rows[0].get("value") and pub and pub[0].get("value"):
        return rows[0]["value"]
    k = ec.generate_private_key(ec.SECP256R1())
    priv = b64u(k.private_numbers().private_value.to_bytes(32, "big"))
    pubraw = k.public_key().public_bytes(serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint)
    now = datetime.now(timezone.utc).isoformat()
    upsert("admin_settings", {"key": "vapid_private", "value": priv, "updated_at": now})
    upsert("public_settings", {"key": "vapid_public", "value": b64u(pubraw), "updated_at": now})
    log.info("Created VAPID key pair")
    return priv


def new_items() -> list[dict]:
    out: list[dict] = []
    for table, path, emoji in (("plays", "/stage/{id}/", "🎭"), ("events", "/events/", "✦"), ("books", "/books/", "📚")):
        try:
            rows = get(table, select="id,title,title_ne", is_published="is.true", notified_at="is.null", order="created_at.asc", limit="50")
        except RuntimeError as e:
            log.warning("%s skipped: %s", table, e)
            continue
        for r in rows:
            out.append({"table": table, "id": r["id"], "title": r["title"], "title_ne": r.get("title_ne"), "url": path.format(id=r["id"]), "emoji": emoji})
    return out


KIND = {"plays": ("New play", "नयाँ नाटक"), "events": ("New event", "नयाँ कार्यक्रम"), "books": ("New book", "नयाँ किताब")}


def payloads(items: list[dict], lang: str) -> list[dict]:
    ne = lang == "ne"
    if len(items) > MAX_SINGLE:
        return [{
            "title": "Mancha",
            "body": f"{len(items)} नयाँ कार्यक्रम Mancha मा" if ne else f"{len(items)} new shows and listings on Mancha",
            "url": "/",
            "tag": "mancha-batch",
        }]
    return [{
        "title": f"{i['emoji']} {KIND[i['table']][1 if ne else 0]}",
        "body": (i["title_ne"] or i["title"]) if ne else i["title"],
        "url": i["url"],
        "tag": f"{i['table']}-{i['id']}",
    } for i in items]


def mark(items: list[dict]) -> None:
    now = datetime.now(timezone.utc).isoformat()
    for t in {i["table"] for i in items}:
        ids = ",".join(i["id"] for i in items if i["table"] == t)
        r = requests.patch(f"{REST}/{t}", headers=H, params={"id": f"in.({ids})"}, data=json.dumps({"notified_at": now}), timeout=30)
        if r.status_code >= 400:
            log.warning("mark %s: %s %s", t, r.status_code, r.text[:200])


def main() -> None:
    priv = vapid_keys()
    items = new_items()
    if not items:
        log.info("Nothing new to announce")
        return
    subs = get("push_subscriptions", select="id,endpoint,p256dh,auth,lang", limit="10000")
    log.info("%d new item(s), %d subscriber(s)", len(items), len(subs))
    sent = gone = 0
    for s in subs:
        for p in payloads(items, s.get("lang") or "en"):
            try:
                webpush(
                    subscription_info={"endpoint": s["endpoint"], "keys": {"p256dh": s["p256dh"], "auth": s["auth"]}},
                    data=json.dumps(p),
                    vapid_private_key=priv,
                    vapid_claims={"sub": CONTACT},
                    ttl=86400,
                )
                sent += 1
            except WebPushException as e:
                code = e.response.status_code if e.response is not None else None
                if code in (404, 410):
                    requests.delete(f"{REST}/push_subscriptions", headers=H, params={"id": f"eq.{s['id']}"}, timeout=30)
                    gone += 1
                    break
                log.warning("push failed (%s): %s", code, str(e)[:160])
    mark(items)
    log.info("Sent %d notification(s); removed %d expired subscriber(s)", sent, gone)


if __name__ == "__main__":
    main()
