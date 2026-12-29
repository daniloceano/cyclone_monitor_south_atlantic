/**
 * Wind at 0.25°, waves and sea surface temperature around the open cyclone (front CM-14).
 *
 * Three stores of the catalogue in the format of lib/era5.ts (docs/ocean-fields.md there):
 * wind025 (wind speed, 0.25°, 6 h), waves (0.5°, 6 h) and sst (0.25°, daily at 12 UTC),
 * each with a climatology:
 *   wind025/climatology/ws10_p{90,95,99}_{00..12}, waves/climatology/hs_p{90,95,99}_{00..12}
 *     values exceeded at most 10, 5 and 1 % of the time at that place (00 = whole year, 01–12 = month);
 *   sst/climatology/sst_mean_{001..366}   usual temperature of that day of the year.
 *
 * Each layer shows the value itself or the value compared with what is usual there:
 * rarity bands for wind and waves, the anomaly for the sea temperature.
 */

import { WIND_PALETTE } from "@/lib/colors";
import { Era5Grid, Era5Meta, Era5Store, isGlobal, loadClimatology, sample } from "@/lib/era5";

export type OceanLayerId = "wind" | "waves" | "sst";
/**
 * The value, or the value compared with what is usual: with the whole year ("compared") or,
 * for wind and waves, with the same month ("month"; Danilo, 2026-12-22: both, by a button).
 * The sea temperature is always compared with the same time of year.
 * "limits": wind and waves beyond the fixed limits of LIMITS.
 */
export type OceanMode = "value" | "compared" | "month" | "limits" | PassageMode;
/** Whole passage of the cyclone (lib/passage.ts), wind and waves: strongest value, hours beyond p95. */
export type PassageMode = "max" | "hours";
export const isPassage = (m: OceanMode): m is PassageMode => m === "max" || m === "hours";
/** The mode a layer can really show: the sea temperature has no passage and no limits. */
export const modeFor = (layer: OceanLayerId, m: OceanMode): OceanMode =>
  (isPassage(m) || m === "limits") && layer === "sst" ? "value" : m;

/** Discrete scale: colours[i] fills edges[i] ≤ v < edges[i + 1]; the last is open-ended. */
export interface Scale {
  edges: number[];
  colors: readonly string[];
  /** Colour below the first edge; null = nothing is drawn. */
  below: string | null;
}

export interface OceanLayer {
  id: OceanLayerId;
  store: Era5Store;
  field: string;
  unit: string;
  decimals: number;
  value: Scale;
}

const WAVE_PALETTE = [
  "#e3f4e6", "#bfe5cf", "#8fd1c4", "#5bb6c0", "#3494b8", "#2570a8", "#2a4a8f", "#38296f", "#3d0f4d",
];
const SEA_PALETTE = [
  "#33226b", "#2f4d9c", "#2f7fb8", "#4fa9b8", "#83c8ae", "#c0dfa5", "#f3e79b", "#f6c063", "#ec8d47", "#d4513a",
  "#96203a",
];

export const OCEAN_LAYERS: OceanLayer[] = [
  {
    id: "wind", store: "wind025", field: "ws10", unit: "m/s", decimals: 1,
    value: { edges: [8, 10, 12, 14, 16, 18, 20, 22, 24], colors: WIND_PALETTE, below: null },
  },
  {
    id: "waves", store: "waves", field: "hs", unit: "m", decimals: 1,
    value: { edges: [2, 3, 4, 5, 6, 7, 8, 9, 10], colors: WAVE_PALETTE, below: null },
  },
  {
    id: "sst", store: "sst", field: "sst", unit: "°C", decimals: 1,
    value: { edges: [0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30], colors: SEA_PALETTE, below: "#1c1240" },
  },
];

/** Percentiles of the rarity bands and their colours (beyond p90, p95 and p99). */
export const PERCENTILES = [90, 95, 99] as const;
export const RARITY_COLORS = ["#fde08a", "#f28e3c", "#a81529"] as const;

/** Anomaly bands (°C); between −0.5 and 0.5 nothing is drawn. */
export const ANOMALY: Scale = {
  edges: [-3, -2, -1, -0.5, 0.5, 1, 2, 3],
  colors: ["#3f7fbf", "#7fb0d9", "#c3dcee", "", "#f9d3bd", "#ee9f7c", "#d6604d", "#a01c2c"],
  below: "#1f4e94",
};

/** Hours with rare wind (steps of 6 h). */
export const HOURS: Scale = {
  edges: [6, 12, 18, 24, 36, 48],
  colors: ["#fde8a6", "#fdbb5c", "#f07f3c", "#cf3a2c", "#8c1330", "#4a0a3a"],
  below: null,
};

/**
 * Fixed limits (sources in docs/live/CM-14/TASKS.md, F8). They belong to given warnings and
 * operations; none is a universal limit of danger. The texts are in i18n (ocean.limits).
 *   wind 14.4 and 17.5 m/s (28 and 34 kt), waves 3 and 4 m: Navy bad weather warnings, coastal
 *     and ocean areas (NORMAM-701); waves 2.5 m: Navy storm surf warning, for waves reaching the coast;
 *   wind 20 m/s, waves 3.5 m: upper limit for offloading to a shuttle tanker (Tannuri et al.);
 *   wind 25 m/s: reference given by Danilo, without a norm behind it.
 */
const LIMIT_COLORS = ["#fde08a", "#f5a742", "#d9482b", "#7a1230"] as const;
export const LIMITS: Record<"wind" | "waves", Scale> = {
  wind: { edges: [14.4, 17.5, 20, 25], colors: LIMIT_COLORS, below: null },
  waves: { edges: [2.5, 3, 3.5, 4], colors: LIMIT_COLORS, below: null },
};

/** Colour of a value, or null when nothing is drawn. */
export function scaleColor(v: number, s: Scale): string | null {
  if (Number.isNaN(v)) return null;
  let i = -1;
  while (i + 1 < s.edges.length && v >= s.edges[i + 1]) i++;
  return (i < 0 ? s.below : s.colors[i]) || null;
}

/** Day of a leap year, 001–366, as in the climatology's file names. */
export function dayOfYear(iso: string): string {
  const d = (Date.UTC(2000, Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10))) - Date.UTC(2000, 0, 1)) / 864e5;
  return String(d + 1).padStart(3, "0");
}

/** The usual values a time is compared with: three percentiles, or the mean of the day. */
export function loadUsual(layer: OceanLayer, meta: Era5Meta, iso: string, mode: OceanMode): Promise<Era5Grid[]> {
  const names =
    layer.id === "sst"
      ? [`sst_mean_${dayOfYear(iso)}`]
      : PERCENTILES.map((p) => `${layer.field}_p${p}_${mode === "month" ? iso.slice(5, 7) : "00"}`);
  return Promise.all(names.map((n) => loadClimatology(layer.store, meta, layer.field, n)));
}

/** Bilinear value, or the nearest grid point where a neighbour has no data (coasts). */
export function sampleSea(g: Era5Grid, lat: number, lon: number): number {
  const v = sample(g, lat, lon);
  if (!Number.isNaN(v) || isGlobal(g)) return v;
  const r = Math.round((lat - g.latFirst) / g.dlat);
  const c = Math.round(((((lon - g.lonFirst) % 360) + 360) % 360) / g.dlon);
  return r < 0 || r >= g.rows || c >= g.cols ? NaN : g.values[r * g.cols + c];
}

/** Number of percentiles exceeded at a place: 0 (common) to 3 (rarest 1 %). */
export function rarity(value: number, usual: Era5Grid[], lat: number, lon: number): number {
  let n = 0;
  for (const g of usual) if (value > sampleSea(g, lat, lon)) n++;
  return n;
}
