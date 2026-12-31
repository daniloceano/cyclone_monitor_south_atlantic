/**
 * Direct link (front CM-12): what is on screen ↔ the address of the page.
 *
 * Everything is in the query string, so the static export serves one HTML file and a
 * link works when opened directly or reloaded under any base path. Short keys:
 *
 *   c  cyclone id            t   time (YYYY-MM-DDTHH, UTC)
 *   v  display variable (links with the former 100 m wind open the 10 m one)
 *   y, m, r, cg, cc, ws      filters: years, months, regions, CPS groups, CPS codes, warm seclusion
 *   ex                       filter: explosive cyclones only
 *   i  intensity bounds      "min..max" (range) or "min.." with prefix "c" (cut-off)
 *   b, bm, bh                basins, basin mode
 *   em                       wind, wave and sea layers, what is shown: "max", "hours", "anomaly" (missing = the selected time)
 *   ed, el                   layers of extremes: definition ("month", "limits") and level (0–3) that counts
 *   sat, era                 satellite product ("off" = hidden), ERA5 layer
 *   d, p, km                 search: dates "from..to", place key or "lat,lon", radius
 *   g                        gallery of notable cyclones: case id, or "all" for the list
 *   lang                     language (see src/i18n)
 *
 * Defaults are left out. The site opens filtered to genesis over South America, so a
 * missing `r` means that default and `r=all` means no region filter.
 */

import {
  BasinFilterMode,
  BasinFilterState,
  DisplayVariable,
  EMPTY_BASIN_FILTER,
  EMPTY_FILTERS,
  EMPTY_INTENSITY,
  FilterState,
  IntensityFilterState,
  SatelliteProduct,
} from "@/types/cyclone";
import { FIELD_LAYERS, type FieldLayerId } from "@/lib/era5";
import { DEFAULT_OCEAN, type OceanView } from "@/lib/ocean";
import { EMPTY_SEARCH, PLACES, SearchState, searchPoint } from "@/lib/search";

export interface SatelliteView {
  product: SatelliteProduct;
  visible: boolean;
}

export interface ViewState {
  cyclone: number | null;
  /** ISO time to the hour, e.g. "2001-05-03T06". */
  time: string | null;
  variable: DisplayVariable;
  /** `regions` is null in a parsed link that leaves the site's default. */
  filters: Omit<FilterState, "regions"> & { regions: string[] | null };
  basin: BasinFilterState;
  satellite: SatelliteView;
  era5: FieldLayerId | "off";
  /** What the wind, wave and sea temperature layers show. */
  ocean: OceanView;
  search: SearchState;
  /** Gallery: case id, "all" for its list, null when the catalogue is open. */
  gallery: string | null;
}

export const DEFAULT_SATELLITE: SatelliteView = { product: "ir", visible: true };

const SEP = "~"; // not in any region, group or basin name
const list = (v: string | null) => (v ? v.split(SEP).filter(Boolean) : []);
const ints = (v: string | null) => list(v).map(Number).filter(Number.isInteger);
const oneOf = <T extends string>(v: string | null, options: readonly T[], fallback: T): T =>
  options.includes(v as T) ? (v as T) : fallback;

function parseIntensity(v: string | null): IntensityFilterState {
  const m = v?.match(/^(c?)(-?[\d.]*)\.\.(-?[\d.]*)$/);
  if (!m) return EMPTY_INTENSITY;
  const n = (s: string) => (s === "" || !Number.isFinite(Number(s)) ? null : Number(s));
  return m[1]
    ? { mode: "cutoff", min: n(m[2]), max: null }
    : { mode: "range", min: n(m[2]), max: n(m[3]) };
}

function parseSearch(q: URLSearchParams): SearchState {
  const s = { ...EMPTY_SEARCH };
  const day = (v: string | undefined) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");
  const [from, to] = (q.get("d") ?? "").split("..");
  s.from = day(from);
  s.to = day(to);
  const p = q.get("p");
  if (p && p in PLACES) s.place = p;
  else if (p && /^-?[\d.]+,-?[\d.]+$/.test(p)) {
    s.place = "custom";
    [s.lat, s.lon] = p.split(",");
  }
  const km = Number(q.get("km"));
  if (km > 0 && km <= 3000) s.km = km;
  return s;
}

export function parseViewLink(search: string): ViewState {
  const q = new URLSearchParams(search);
  const cyclone = Number(q.get("c"));
  const r = q.get("r");
  const sat = q.get("sat");
  const wind100 = q.get("v") === "wind100"; // no longer on the site
  return {
    cyclone: Number.isInteger(cyclone) && cyclone > 0 ? cyclone : null,
    time: /^\d{4}-\d{2}-\d{2}T\d{2}$/.test(q.get("t") ?? "") ? q.get("t") : null,
    variable: wind100 ? "wind10" : oneOf(q.get("v"), ["vor42", "wind10"] as const, "vor42"),
    filters: {
      ...EMPTY_FILTERS,
      years: ints(q.get("y")),
      months: ints(q.get("m")),
      regions: r === null ? null : r === "all" ? [] : list(r),
      cpsGroups: list(q.get("cg")),
      cpsClasses: list(q.get("cc")),
      warmSeclusionOnly: q.get("ws") === "1",
      explosiveOnly: q.get("ex") === "1",
      intensity: parseIntensity(wind100 ? null : q.get("i")), // its bounds were for 100 m
    },
    basin: {
      selectedBasins: list(q.get("b")),
      mode: oneOf<BasinFilterMode>(q.get("bm"), ["center", "wind_max", "any"], EMPTY_BASIN_FILTER.mode),
    },
    satellite: {
      product: oneOf<SatelliteProduct>(sat, ["ir", "wv"], "ir"), // "tc" is no longer shown: falls back to ir
      visible: sat !== "off",
    },
    era5: oneOf<FieldLayerId | "off">(q.get("era"), [...FIELD_LAYERS, "off"], "off"),
    ocean: {
      show: oneOf(q.get("em"), ["now", "max", "hours", "anomaly"] as const, DEFAULT_OCEAN.show),
      def: oneOf(q.get("ed"), ["year", "month", "limits"] as const, DEFAULT_OCEAN.def),
      level: Number(oneOf(q.get("el"), ["0", "1", "2", "3"] as const, "1")),
    },
    search: parseSearch(q),
    gallery: /^[a-z]+$/.test(q.get("g") ?? "") ? q.get("g") : null,
  };
}

/**
 * Query string of a view. `defaultRegions` is the region filter the site opens with
 * for the loaded data (empty when the build has no such default).
 */
export function viewQuery(view: ViewState, defaultRegions: string[], lang: string): string {
  const q = new URLSearchParams();
  const put = (k: string, v: string | number | null | undefined) => {
    if (v !== null && v !== undefined && v !== "") q.set(k, String(v));
  };
  const { filters: f, basin: b, search: s } = view;
  put("g", view.gallery);
  put("c", view.cyclone);
  if (view.cyclone !== null || view.gallery !== null) put("t", view.time);
  if (view.variable !== "vor42") put("v", view.variable);
  put("y", f.years.join(SEP));
  put("m", f.months.join(SEP));
  const regions = f.regions ?? defaultRegions;
  if (regions.join(SEP) !== defaultRegions.join(SEP)) put("r", regions.join(SEP) || "all");
  put("cg", f.cpsGroups.join(SEP));
  put("cc", f.cpsClasses.join(SEP));
  if (f.warmSeclusionOnly) put("ws", 1);
  if (f.explosiveOnly) put("ex", 1);
  const { mode, min, max } = f.intensity;
  if (min !== null || max !== null) {
    put("i", mode === "cutoff" ? `c${min ?? ""}..` : `${min ?? ""}..${max ?? ""}`);
  }
  if (b.selectedBasins.length > 0) {
    put("b", b.selectedBasins.join(SEP));
    if (b.mode !== EMPTY_BASIN_FILTER.mode) put("bm", b.mode);
  }
  if (!view.satellite.visible) put("sat", "off");
  else if (view.satellite.product !== "ir") put("sat", view.satellite.product);
  if (view.era5 !== "off") put("era", view.era5);
  const o = view.ocean;
  if (o.show !== DEFAULT_OCEAN.show) put("em", o.show);
  if (o.def !== DEFAULT_OCEAN.def) put("ed", o.def);
  if (o.level !== DEFAULT_OCEAN.level) put("el", String(o.level));
  if (s.from || s.to) put("d", s.to ? `${s.from}..${s.to}` : s.from);
  const point = searchPoint(s);
  if (point) {
    put("p", s.place === "custom" ? point.join(",") : s.place);
    if (s.km !== EMPTY_SEARCH.km) put("km", s.km);
  }
  put("lang", lang);
  return q.toString();
}
