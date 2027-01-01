/**
 * Address of the maps and statistics page (front CM-13). The filters use the keys of
 * lib/viewLink.ts; a missing `r` means no region filter here (the map opens on South America, this
 * page on every cyclone). Own keys:
 *   a   tab: "stats" or "compare" (missing = maps)
 *   k   "genesis", "peak" or "lysis" (missing = passage)      ph  phase, one letter of LETTER_PHASE
 *   p   place key, "lat,lon" or "b:" + basin id               km  distance
 *   s   orders of the phases, "IGMD~GMD"
 *   cm  phases of the climate modes, "e1~e2~sp" (lib/modes.ts)
 *   d   "1": the map shows group A minus group B
 *   vs  second group of cyclones: a whole address of the keys of a group, encoded
 *   c   cyclone, c2 second cyclone to compare
 */

import { DEFAULT_KM, DENSITY_KINDS, DISTANCES, DensityKind, LETTER_PHASE, PhaseLetter } from "@/lib/analysis";
import { MODE_CODES } from "@/lib/modes";
import { DEFAULT_OCEAN } from "@/lib/ocean";
import { EMPTY_SEARCH, PLACES } from "@/lib/search";
import { DEFAULT_SATELLITE, ViewState, parseViewLink, viewQuery } from "@/lib/viewLink";
import { BasinFilterState, DisplayVariable, EMPTY_BASIN_FILTER, EMPTY_FILTERS, FilterState } from "@/types/cyclone";

export type AnalysisTab = "maps" | "stats" | "compare";
export const ANALYSIS_TABS: AnalysisTab[] = ["maps", "stats", "compare"];

/** A choice of cyclones and of the hours that count: what the left panel and the bar above the map say. */
export interface Group {
  filters: FilterState;
  basin: BasinFilterState;
  kind: DensityKind;
  phase: PhaseLetter | null;
  km: number;
  /** Place key, "lat,lon", "b:" + basin id, or "". */
  place: string;
}

export interface AnalysisView extends Group {
  tab: AnalysisTab;
  variable: DisplayVariable;
  /** Second group, to compare with the one above. */
  other: Group | null;
  /** The map shows A minus B. */
  difference: boolean;
  cyclones: [number | null, number | null];
}

export const DEFAULT_ANALYSIS: AnalysisView = {
  tab: "maps", variable: "vor42", filters: EMPTY_FILTERS, basin: EMPTY_BASIN_FILTER,
  kind: "track", phase: null, km: DEFAULT_KM, place: "", other: null, difference: false, cyclones: [null, null],
};

export const groupOf = ({ filters, basin, kind, phase, km, place }: Group): Group => ({ filters, basin, kind, phase, km, place });

const id = (v: string | null) => (v && /^\d{8}$/.test(v) ? Number(v) : null);

function parseGroup(search: string): Group {
  const q = new URLSearchParams(search);
  const view = parseViewLink(search);
  const place = q.get("p") ?? "";
  const km = Number(q.get("km"));
  return {
    filters: {
      ...view.filters,
      regions: view.filters.regions ?? [],
      sequences: (q.get("s") ?? "").split("~").filter((x) => /^[IGMDR]+$/.test(x)),
      modes: (q.get("cm") ?? "").split("~").filter((x) => MODE_CODES.includes(x)),
    },
    basin: view.basin,
    kind: DENSITY_KINDS.find((x) => x === q.get("k")) ?? "track",
    phase: (q.get("ph") ?? "") in LETTER_PHASE ? (q.get("ph") as PhaseLetter) : null,
    km: DISTANCES.includes(km) ? km : DEFAULT_KM,
    place: place in PLACES || /^(-?[\d.]+,-?[\d.]+|b:.+)$/.test(place) ? place : "",
  };
}

export function parseAnalysisLink(search: string): AnalysisView {
  const q = new URLSearchParams(search);
  const other = q.get("vs");
  return {
    ...parseGroup(search),
    tab: ANALYSIS_TABS.find((x) => x === q.get("a")) ?? "maps",
    variable: parseViewLink(search).variable,
    other: other === null ? null : parseGroup(other),
    difference: other !== null && q.get("d") === "1",
    cyclones: [id(q.get("c")), id(q.get("c2"))],
  };
}

const plain = (g: Group, variable: DisplayVariable): ViewState => ({
  cyclone: null, time: null, variable, filters: g.filters, basin: g.basin,
  satellite: DEFAULT_SATELLITE, era5: "off", ocean: DEFAULT_OCEAN, search: EMPTY_SEARCH, gallery: null,
});

function groupQuery(g: Group, variable: DisplayVariable, lang: string): URLSearchParams {
  const q = new URLSearchParams(viewQuery(plain(g, variable), [], lang));
  if (g.filters.sequences.length) q.set("s", g.filters.sequences.join("~"));
  if (g.filters.modes.length) q.set("cm", g.filters.modes.join("~"));
  if (g.kind !== "track") q.set("k", g.kind);
  if (g.phase) q.set("ph", g.phase);
  if (g.place) q.set("p", g.place);
  if (g.km !== DEFAULT_KM) q.set("km", String(g.km));
  return q;
}

export function analysisQuery(v: AnalysisView, lang: string): string {
  const q = groupQuery(v, v.variable, lang);
  if (v.tab !== "maps") q.set("a", v.tab);
  if (v.other) {
    if (v.difference) q.set("d", "1");
    const o = groupQuery(v.other, v.variable, lang);
    o.delete("v"); // one variable and one language for both
    o.delete("lang");
    q.set("vs", o.toString());
  }
  if (v.cyclones[0]) q.set("c", String(v.cyclones[0]));
  if (v.cyclones[1]) q.set("c2", String(v.cyclones[1]));
  return q.toString();
}

/** The map with the filters of a group (the map has no filter by order of the phases or climate mode), or with one cyclone open. */
export const mapQuery = (g: Group, variable: DisplayVariable, defaultRegions: string[], lang: string, cyclone: number | null = null) =>
  viewQuery({ ...plain(g, variable), cyclone }, defaultRegions, lang);
