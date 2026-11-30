"use client";

export function CityChips({ cities, value, onChange }: { cities: string[]; value: string; onChange: (c: string) => void }) {
  if (cities.length < 2) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {["All", ...cities].map((c) => (
        <button
          key={c}
          onClick={() => onChange(c)}
          className={`rounded-full px-3 py-1.5 text-sm ring-1 transition ${
            value === c ? "bg-primary text-bg ring-primary" : "bg-card text-muted ring-line hover:text-text"
          }`}
        >
          {c}
        </button>
      ))}
    </div>
  );
}
