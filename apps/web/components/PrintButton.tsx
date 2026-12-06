"use client";

import { T } from "./i18n";

export function PrintButton() {
  return (
    <button onClick={() => window.print()} className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-bg transition hover:brightness-110 active:scale-95">
      🖨 <T k="partners.qrPrint" />
    </button>
  );
}
