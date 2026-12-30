"use client";

import Link from "next/link";

import { T } from "@/components/i18n";
import { useAdminFlag } from "@/lib/adminFlag";

/** Footer Admin link, shown only on a device where an admin has signed in. */
export function AdminLink() {
  return useAdminFlag() ? <Link href="/admin/" className="hover:text-text"><T k="nav.admin" /></Link> : null;
}
