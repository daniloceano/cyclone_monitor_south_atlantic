/**
 * Gallery of notable cyclones (front CM-12): named systems with published positions.
 *
 * A separate set from the catalogue. Cases have no catalogue ID and the site never
 * links them to one: the button "find in the catalogue" only fills the search by date
 * and place. Positions are drawn as published, joined by straight lines, with no
 * interpolated time. File made by scripts/build_notable_cases.py.
 */

import { useEffect, useState } from "react";
import type { SearchState } from "@/lib/search";

/** Class codes; the source's own wording is `orig` in each point. */
export type CaseClass = "EX" | "HY" | "SD" | "SS" | "TD" | "TS" | "H1" | "H2" | "UN";

export interface CasePoint {
  /** UTC, stored without zone. */
  t: string;
  lat: number;
  lon: number;
  c: CaseClass;
  orig: string;
  /** Knots, as published; may be a range ("25/30"). */
  wind: string;
  /** Central pressure (hPa), null when the source gives none. */
  p: number | null;
}

export interface CaseSource {
  name: string;
  authors?: string[];
  year?: number;
  journal?: string;
  volume?: string;
  pages?: string;
  version?: string;
  doi?: string;
  url?: string;
  license?: string;
}

export interface NotableCase {
  id: string;
  name: string;
  year: number;
  source: string;
  url: string;
  locator: string;
  points: CasePoint[];
}

export interface NotableData {
  sources: Record<string, CaseSource>;
  cases: NotableCase[];
}

/** Colours by structure, the same hues the site uses for the phase-space classes. */
const STRUCTURE_COLORS = { cold: "#2563eb", hybrid: "#c026d3", warm: "#dc2626", none: "#64748b" };
const CLASS_STYLE: Record<CaseClass, { color: string; radius: number }> = {
  EX: { color: STRUCTURE_COLORS.cold, radius: 6 },
  HY: { color: STRUCTURE_COLORS.hybrid, radius: 6 },
  SD: { color: STRUCTURE_COLORS.hybrid, radius: 5 },
  SS: { color: STRUCTURE_COLORS.hybrid, radius: 8 },
  TD: { color: STRUCTURE_COLORS.warm, radius: 5 },
  TS: { color: STRUCTURE_COLORS.warm, radius: 8 },
  H1: { color: STRUCTURE_COLORS.warm, radius: 11 },
  H2: { color: STRUCTURE_COLORS.warm, radius: 12 },
  UN: { color: STRUCTURE_COLORS.none, radius: 6 },
};
export const classStyle = (c: CaseClass) => CLASS_STYLE[c];

/** Studies of each case, by DOI. */
export const CASE_STUDIES: Record<string, { label: string; doi: string }[]> = {
  catarina: [{ label: "McTaggart-Cowan et al. (2006)", doi: "10.1175/MWR3330.1" }],
  anita: [
    { label: "Dias Pinto et al. (2013)", doi: "10.1002/jgrd.50830" },
    { label: "Reboita et al. (2019)", doi: "10.1029/2019GL083415" },
  ],
  iba: [{ label: "Reboita et al. (2021)", doi: "10.1029/2020JD033431" }],
  akara: [
    { label: "Reboita et al. (2024)", doi: "10.3390/jmse12111934" },
    { label: "de Souza et al. (2026)", doi: "10.1007/s00382-026-08062-x" },
  ],
};

/** Upper value of a published wind ("25/30" → 30). */
const windTop = (w: string) => Math.max(...w.split("/").map(Number));

/** Published extremes of a case, in the source's own numbers. */
export function caseExtremes(c: NotableCase): { wind: CasePoint; pressure: CasePoint | null } {
  const wind = c.points.reduce((a, b) => (windTop(b.wind) > windTop(a.wind) ? b : a));
  const withP = c.points.filter((p) => p.p !== null);
  return {
    wind,
    pressure: withP.length ? withP.reduce((a, b) => (b.p! < a.p! ? b : a)) : null,
  };
}

/**
 * Search of the catalogue for the dates of a case, within 500 km of its middle
 * published position. Proximity only: it does not identify the cyclone.
 */
export function searchNear(c: NotableCase): SearchState {
  const mid = c.points[Math.floor(c.points.length / 2)];
  return {
    from: c.points[0].t.slice(0, 10),
    to: c.points[c.points.length - 1].t.slice(0, 10),
    place: "custom",
    lat: String(mid.lat),
    lon: String(mid.lon),
    km: 500,
  };
}

let cache: Promise<NotableData> | null = null;

/** The gallery's file, downloaded the first time it is needed. */
export function useNotable(enabled: boolean): { data: NotableData | null; failed: boolean } {
  const [data, setData] = useState<NotableData | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    cache ??= fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/notable/cases.json`).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json() as Promise<NotableData>;
    });
    cache.then(
      (d) => !cancelled && setData(d),
      () => {
        cache = null; // try again next time
        if (!cancelled) setFailed(true);
      }
    );
    return () => {
      cancelled = true;
    };
  }, [enabled]);
  return { data, failed };
}
