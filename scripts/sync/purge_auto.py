"""One-time purge (2027-01-01): delete rows the paused Katajaam finder created (managed_by='auto').
Rows edited in admin are 'admin' and stay."""
import os
from urllib.parse import urlparse
from supabase import create_client
raw = os.environ["SUPABASE_URL"].strip()
raw = raw if "://" in raw else "https://" + raw
u = urlparse(raw)
sb = create_client(f"{u.scheme}://{u.netloc}", os.environ["SUPABASE_SECRET_KEY"])
for table in ("events", "plays"):
    rows = sb.table(table).select("id").eq("managed_by", "auto").execute().data or []
    ids = [r["id"] for r in rows]
    print(f"{table}: {len(ids)} auto rows")
    for i in range(0, len(ids), 100):
        sb.table(table).delete().in_("id", ids[i:i+100]).execute()
    left = sb.table(table).select("id", count="exact").eq("managed_by", "auto").execute().count
    total = sb.table(table).select("id", count="exact").execute().count
    print(f"{table}: auto left {left}, total now {total}")
