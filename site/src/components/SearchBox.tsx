"use client";

/** Search by date and place, above the list of cyclones (rules in lib/search.ts). */

import { useState } from "react";
import { useI18n } from "@/i18n";
import { EMPTY_SEARCH, PLACES, RADII, SearchState, isSearchActive, searchPoint } from "@/lib/search";

interface Props {
  search: SearchState;
  onChange: (s: SearchState) => void;
  /** First and last day of the catalogue, YYYY-MM-DD. */
  firstDay: string;
  lastDay: string;
}

const FIELD =
  "w-full min-w-0 px-1.5 py-1 text-xs border border-gray-300 rounded bg-white focus:outline-none focus:ring-1 focus:ring-blue-500";

export default function SearchBox({ search, onChange, firstDay, lastDay }: Props) {
  const { t, f } = useI18n();
  const active = isSearchActive(search);
  const [opened, setOpened] = useState(false);
  const open = opened || active;
  const set = (patch: Partial<SearchState>) => onChange({ ...search, ...patch });

  return (
    <div className="mt-2 border border-gray-200 rounded" data-testid="search-date-place">
      <button
        onClick={() => {
          if (open && active) onChange(EMPTY_SEARCH);
          setOpened(!open);
        }}
        aria-expanded={open}
        className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs text-gray-700 hover:bg-gray-50"
      >
        <span className={active ? "font-medium text-blue-700" : ""}>{t.search.byDatePlace}</span>
        <span className="text-gray-400">{active ? t.search.clear : open ? "▲" : "▼"}</span>
      </button>
      {open && (
        <div className="px-2.5 pb-2 space-y-1.5 text-[11px] text-gray-500">
          <div className="grid grid-cols-2 gap-2">
            <label>
              {t.search.date}
              <input
                type="date"
                min={firstDay}
                max={lastDay}
                value={search.from}
                onChange={(e) => set({ from: e.target.value })}
                className={FIELD}
              />
            </label>
            <label>
              {t.search.to}
              <input
                type="date"
                min={search.from || firstDay}
                max={lastDay}
                value={search.to}
                onChange={(e) => set({ to: e.target.value })}
                className={FIELD}
              />
            </label>
          </div>
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <label className="min-w-0">
              {t.search.place}
              <select value={search.place} onChange={(e) => set({ place: e.target.value })} className={FIELD}>
                <option value="">{t.search.anyPlace}</option>
                {Object.keys(PLACES).map((k) => (
                  <option key={k} value={k}>
                    {t.search.places[k]}
                  </option>
                ))}
                <option value="custom">{t.search.custom}</option>
              </select>
            </label>
            <label>
              {t.search.within}
              <select value={search.km} onChange={(e) => set({ km: Number(e.target.value) })} className={FIELD}>
                {[...new Set([...RADII, search.km])].sort((a, b) => a - b).map((km) => (
                  <option key={km} value={km}>
                    {f.int(km)} km
                  </option>
                ))}
              </select>
            </label>
          </div>
          {search.place === "custom" && (
            <div className="grid grid-cols-2 gap-2">
              {(["lat", "lon"] as const).map((k) => (
                <label key={k}>
                  {t.search[k]}
                  <input
                    type="text"
                    inputMode="text"
                    placeholder={k === "lat" ? "-27.6" : "-48.5"}
                    value={search[k]}
                    onChange={(e) => set({ [k]: e.target.value })}
                    className={FIELD}
                  />
                </label>
              ))}
            </div>
          )}
          <p className="leading-snug">
            {t.search.meaning(search.from !== "" || search.to !== "", searchPoint(search) !== null, f.int(search.km))}
          </p>
        </div>
      )}
    </div>
  );
}
