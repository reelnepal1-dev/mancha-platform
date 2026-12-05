"use client";

import { T } from "./i18n";

export function CityChips({ cities, value, onChange }: { cities: string[]; value: string; onChange: (c: string) => void }) {
  if (cities.length < 2) return null;
  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
      {["All", ...cities].map((c) => (
        <button
          key={c}
          onClick={() => onChange(c)}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition active:scale-95 ${
            value === c ? "bg-primary text-bg shadow-lg shadow-primary/20" : "glass text-muted hover:text-text"
          }`}
        >
          {c === "All" ? <T k="allCities" /> : c}
        </button>
      ))}
    </div>
  );
}
