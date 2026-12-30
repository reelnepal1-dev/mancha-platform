"use client";

import { useEffect, useState } from "react";

/** Set by /admin after the database confirms is_admin(). Only hides or shows the Admin link; access itself is enforced in the database. */
const KEY = "mancha.isAdmin";

export function setAdminFlag(on: boolean) {
  try {
    if (on) localStorage.setItem(KEY, "1");
    else localStorage.removeItem(KEY);
  } catch {}
}

export function useAdminFlag(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    try { setOn(localStorage.getItem(KEY) === "1"); } catch {}
  }, []);
  return on;
}
