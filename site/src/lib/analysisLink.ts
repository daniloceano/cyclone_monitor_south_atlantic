/**
 * Address of the maps and statistics page (front CM-13). The filters use the keys of
 * lib/viewLink.ts; a missing `r` means no region filter here (the map opens on South America, this
 * page on every cyclone). Own keys:
 *   a   tab: "stats" or "compare" (missing = maps)
 *   k   "genesis" or "lysis" (missing = passage)      ph  phase, one letter of LETTER_PHASE
 *   p   place key, "lat,lon" or "b:" + basin id       km  distance
 *   c   cyclone, c2 second cyclone to compare
 */

import { DEFAULT_KM, DISTANCES, DensityKind, LETTER_PHASE, PhaseLetter } from "@/lib/analysis";
import { DEFAULT_OCEAN } from "@/lib/ocean";
import { EMPTY_SEARCH, PLACES } from "@/lib/search";
import { DEFAULT_SATELLITE, ViewState, parseViewLink, viewQuery } from "@/lib/viewLink";
import { BasinFilterState, DisplayVariable, EMPTY_BASIN_FILTER, EMPTY_FILTERS, FilterState } from "@/types/cyclone";

export type AnalysisTab = "maps" | "stats" | "compare";
export const ANALYSIS_TABS: AnalysisTab[] = ["maps", "stats", "compare"];

export interface AnalysisView {
  tab: AnalysisTab;
  variable: DisplayVariable;
  filters: FilterState;
  basin: BasinFilterState;
  kind: DensityKind;
  phase: PhaseLetter | null;
  km: number;
  /** Place key, "lat,lon", "b:" + basin id, or "". */
  place: string;
  cyclones: [number | null, number | null];
}

export const DEFAULT_ANALYSIS: AnalysisView = {
  tab: "maps", variable: "vor42", filters: EMPTY_FILTERS, basin: EMPTY_BASIN_FILTER,
  kind: "track", phase: null, km: DEFAULT_KM, place: "", cyclones: [null, null],
};

/** Filters this page offers: CPS and explosive cyclones enter with their statistics (second step). */
const offered = (f: FilterState): FilterState => ({
  ...f, cpsGroups: [], cpsClasses: [], warmSeclusionOnly: false, explosiveOnly: false,
});

const id = (v: string | null) => (v && /^\d{8}$/.test(v) ? Number(v) : null);

export function parseAnalysisLink(search: string): AnalysisView {
  const q = new URLSearchParams(search);
  const view = parseViewLink(search);
  const place = q.get("p") ?? "";
  const km = Number(q.get("km"));
  return {
    tab: ANALYSIS_TABS.find((x) => x === q.get("a")) ?? "maps",
    variable: view.variable,
    filters: offered({ ...view.filters, regions: view.filters.regions ?? [] }),
    basin: view.basin,
    kind: (["genesis", "lysis"] as const).find((x) => x === q.get("k")) ?? "track",
    phase: (q.get("ph") ?? "") in LETTER_PHASE ? (q.get("ph") as PhaseLetter) : null,
    km: DISTANCES.includes(km) ? km : DEFAULT_KM,
    place: place in PLACES || /^(-?[\d.]+,-?[\d.]+|b:.+)$/.test(place) ? place : "",
    cyclones: [id(q.get("c")), id(q.get("c2"))],
  };
}

const plain = (v: AnalysisView): ViewState => ({
  cyclone: null, time: null, variable: v.variable, filters: v.filters, basin: v.basin,
  satellite: DEFAULT_SATELLITE, era5: "off", ocean: DEFAULT_OCEAN, search: EMPTY_SEARCH, gallery: null,
});

export function analysisQuery(v: AnalysisView, lang: string): string {
  const q = new URLSearchParams(viewQuery(plain(v), [], lang));
  if (v.tab !== "maps") q.set("a", v.tab);
  if (v.kind !== "track") q.set("k", v.kind);
  if (v.phase) q.set("ph", v.phase);
  if (v.place) q.set("p", v.place);
  if (v.km !== DEFAULT_KM) q.set("km", String(v.km));
  if (v.cyclones[0]) q.set("c", String(v.cyclones[0]));
  if (v.cyclones[1]) q.set("c2", String(v.cyclones[1]));
  return q.toString();
}

/** The map with the filters of this page, or with one cyclone open. */
export const mapQuery = (v: AnalysisView, defaultRegions: string[], lang: string, cyclone: number | null = null) =>
  viewQuery({ ...plain(v), cyclone }, defaultRegions, lang);
