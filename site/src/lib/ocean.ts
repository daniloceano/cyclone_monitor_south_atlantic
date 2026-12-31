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
 * Period and energy flux of the waves (front CM-18) are two more layers of the waves store: the
 * peak period (tp), and the flux computed here from the height (hs) and the energy period (te).
 *
 * Wind and waves are two layers each (Danilo, 2026-12-30): the value, and the extremes, where the
 * definition of an extreme is chosen (the place's own percentiles, of the year or of the month,
 * or fixed limits) and is the same for the selected time and for the hours of the passage.
 */

import { WIND_PALETTE } from "@/lib/colors";
import { Era5Grid, Era5Meta, Era5Store, FieldLayerId, isGlobal, loadClimatology, loadEra5Grid, loadStatic, sample } from "@/lib/era5";

export type OceanBase = "wind" | "waves" | "period" | "energy" | "sst";
/** What has definitions of an extreme and a passage. */
export type ExtremeBase = "wind" | "waves";
export const hasExtremes = (b: OceanBase): b is ExtremeBase => b === "wind" || b === "waves";
/** Fields of the waves store, with the direction the waves come from. */
export const isSea = (b: OceanBase) => b === "waves" || b === "period" || b === "energy";
export type OceanLayerId = Exclude<FieldLayerId, "surface" | "z500" | "jet250">;

/** What defines an extreme: percentiles of the whole year, of the same month, or fixed limits. */
export type ExtremeDef = "year" | "month" | "limits";
export const EXTREME_DEFS: ExtremeDef[] = ["year", "month", "limits"];
/** The selected time, the strongest value or the hours of the passage, the sea's departure from normal. */
export type OceanShow = "now" | "max" | "hours" | "anomaly";

/** What the user chose, shared by the layers of wind, waves and sea temperature. */
export interface OceanView {
  show: OceanShow;
  def: ExtremeDef;
  /** Which percentile or limit counts in the passage (index in PERCENTILES or LIMITS). */
  level: number;
}
export const DEFAULT_OCEAN: OceanView = { show: "now", def: "year", level: 1 }; // p95, or the second limit

/** What a layer draws for a choice. */
export type OceanMode = "value" | "anomaly" | "max" | "hours" | ExtremeDef;
export const isPassage = (m: OceanMode): m is "max" | "hours" => m === "max" || m === "hours";

/** Discrete scale: colours[i] fills edges[i] ≤ v < edges[i + 1]; the last is open-ended. */
export interface Scale {
  edges: number[];
  colors: readonly string[];
  /** Colour below the first edge; null = nothing is drawn. */
  below: string | null;
}

export interface OceanLayer {
  id: OceanLayerId;
  base: OceanBase;
  /** What it can show, in the order of the list; the first is the default. */
  shows: OceanShow[];
  /** Only what is beyond the chosen definition. */
  extreme: boolean;
  store: Era5Store;
  field: string;
  /** Other fields it needs, constant ones included; without them the layer is not offered. */
  needs?: string[];
  unit: string;
  decimals: number;
  value: Scale;
}

const WAVE_PALETTE = [
  "#e3f4e6", "#bfe5cf", "#8fd1c4", "#5bb6c0", "#3494b8", "#2570a8", "#2a4a8f", "#38296f", "#3d0f4d",
];
const PERIOD_PALETTE = ["#e8f0c9", "#c5dd9c", "#8fc58a", "#55a684", "#2f8481", "#28607a", "#2b3f6b", "#2a1f4e"];
const ENERGY_PALETTE = ["#fff0b8", "#fdd27a", "#fba94f", "#f27a3d", "#db4b3f", "#b22a53", "#7d1a62", "#450f55"];
const SEA_PALETTE = [
  "#33226b", "#2f4d9c", "#2f7fb8", "#4fa9b8", "#83c8ae", "#c0dfa5", "#f3e79b", "#f6c063", "#ec8d47", "#d4513a",
  "#96203a",
];

type Shared = Omit<OceanLayer, "id" | "extreme" | "shows">;
const WIND: Shared = {
  base: "wind", store: "wind025", field: "ws10", unit: "m/s", decimals: 1,
  value: { edges: [8, 10, 12, 14, 16, 18, 20, 22, 24], colors: WIND_PALETTE, below: null },
};
const WAVES: Shared = {
  base: "waves", store: "waves", field: "hs", unit: "m", decimals: 1,
  value: { edges: [2, 3, 4, 5, 6, 7, 8, 9, 10], colors: WAVE_PALETTE, below: null },
};

export const OCEAN_LAYERS: OceanLayer[] = [
  { ...WIND, id: "wind", extreme: false, shows: ["now", "max"] },
  { ...WIND, id: "windx", extreme: true, shows: ["now", "hours"] },
  { ...WAVES, id: "waves", extreme: false, shows: ["now"] },
  // Only high waves are traced back to the cyclone, so their maximum depends on the definition.
  { ...WAVES, id: "wavesx", extreme: true, shows: ["now", "max", "hours"] },
  {
    id: "period", base: "period", extreme: false, shows: ["now"],
    store: "waves", field: "tp", unit: "s", decimals: 0,
    value: { edges: [6, 8, 10, 12, 14, 16, 18], colors: PERIOD_PALETTE.slice(1), below: PERIOD_PALETTE[0] },
  },
  {
    id: "energy", base: "energy", extreme: false, shows: ["now"],
    store: "waves", field: "hs", needs: ["te", "depth"], unit: "kW/m", decimals: 0,
    value: { edges: [10, 25, 50, 100, 150, 200, 300, 500], colors: ENERGY_PALETTE, below: null },
  },
  {
    id: "sst", base: "sst", extreme: false, shows: ["now", "anomaly"],
    store: "sst", field: "sst", unit: "°C", decimals: 1,
    value: { edges: [0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30], colors: SEA_PALETTE, below: "#1c1240" },
  },
];

/** The build has what the layer needs. */
export const offered = (layer: OceanLayer, meta: Era5Meta | null): boolean =>
  !!meta && [layer.field, ...(layer.needs ?? [])].every((f) => !!(meta.fields[f] ?? meta.static?.[f]));

const G = 9.81;
/** ρg² / 64π in kW/m per m²·s, with ρ = 1025 kg/m³: about 0.49. */
export const FLUX = (1025 * G * G) / (64 * Math.PI) / 1000;

export interface WaveEnergy {
  /** Energy flux per metre of crest, kW/m, by the deep-water formula ρg²/(64π)·Hs²·Te. */
  flux: Era5Grid;
  hs: Era5Grid;
  te: Era5Grid;
  /** 1 where the depth is less than half the wavelength, so the formula is off by up to about 17 %. */
  shallow: Uint8Array;
}
export async function loadEnergy(meta: Era5Meta, stamp: string): Promise<WaveEnergy> {
  const [hs, te, depth] = await Promise.all([
    loadEra5Grid("waves", meta, "hs", stamp),
    loadEra5Grid("waves", meta, "te", stamp),
    loadStatic("waves", meta, "depth"),
  ]);
  const values = hs.values.map((h, i) => FLUX * h * h * te.values[i]);
  const shallow = Uint8Array.from(values, (v, i) =>
    !Number.isNaN(v) && depth.values[i] < (G * te.values[i] ** 2) / (4 * Math.PI) ? 1 : 0
  );
  return { flux: { ...hs, values }, hs, te, shallow };
}

/** What a layer really shows for a choice that may come from another layer. */
export const showFor = (layer: OceanLayer, v: OceanView): OceanShow =>
  layer.shows.includes(v.show) ? v.show : layer.shows[0];
export const modeFor = (layer: OceanLayer, v: OceanView): OceanMode => {
  const show = showFor(layer, v);
  return show === "now" ? (layer.extreme ? v.def : "value") : show;
};

/** Percentiles of the rarity bands and their colours (beyond p90, p95 and p99). */
export const PERCENTILES = [90, 95, 99] as const;
export const RARITY_COLORS = ["#fde08a", "#f28e3c", "#a81529"] as const;

/** Anomaly bands (°C); between −0.5 and 0.5 nothing is drawn. */
export const ANOMALY: Scale = {
  edges: [-3, -2, -1, -0.5, 0.5, 1, 2, 3],
  colors: ["#3f7fbf", "#7fb0d9", "#c3dcee", "", "#f9d3bd", "#ee9f7c", "#d6604d", "#a01c2c"],
  below: "#1f4e94",
};

/** Hours beyond the chosen definition (steps of 6 h). */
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
export const LIMITS: Record<ExtremeBase, Scale> = {
  wind: { edges: [14.4, 17.5, 20, 25], colors: LIMIT_COLORS, below: null },
  waves: { edges: [2.5, 3, 3.5, 4], colors: LIMIT_COLORS, below: null },
};

/** v ≥ edge in 32 bits, as the fields are kept: a stored 14.4 is a little below the 64-bit one. */
export const reaches = (v: number, edge: number) => Math.fround(v) >= Math.fround(edge);

/** Colour of a value, or null when nothing is drawn. */
export function scaleColor(v: number, s: Scale): string | null {
  if (Number.isNaN(v)) return null;
  let i = -1;
  while (i + 1 < s.edges.length && reaches(v, s.edges[i + 1])) i++;
  return (i < 0 ? s.below : s.colors[i]) || null;
}

/** Day of a leap year, 001–366, as in the climatology's file names. */
export function dayOfYear(iso: string): string {
  const d = (Date.UTC(2000, Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10))) - Date.UTC(2000, 0, 1)) / 864e5;
  return String(d + 1).padStart(3, "0");
}

/** The usual values a time is compared with: three percentiles, or the mean of the day. */
export function loadUsual(layer: OceanLayer, meta: Era5Meta, iso: string, mode: OceanMode): Promise<Era5Grid[]> {
  if (layer.base === "period" || layer.base === "energy") return Promise.resolve([]);
  const names =
    layer.base === "sst"
      ? [`sst_mean_${dayOfYear(iso)}`]
      : PERCENTILES.map((p) => `${layer.field}_p${p}_${mode === "month" ? iso.slice(5, 7) : "00"}`);
  return Promise.all(names.map((n) => loadClimatology(layer.store, meta, layer.field, n)));
}

/** The bound a value must pass to count in the passage, at every grid point. */
export interface Threshold {
  values: ArrayLike<number>;
  /** Fixed limits count from the value itself (≥), percentiles beyond it (>), as in the colours. */
  inclusive: boolean;
}
export const passes = (x: number, t: Threshold, i: number) => (t.inclusive ? reaches(x, t.values[i]) : x > t.values[i]);

export const levelsOf = (base: OceanBase, def: ExtremeDef): readonly number[] =>
  def === "limits" && hasExtremes(base) ? LIMITS[base].edges : PERCENTILES;

/** The chosen definition at a time (only the month's percentiles change along the passage). */
export async function loadThreshold(layer: OceanLayer, meta: Era5Meta, v: OceanView, iso: string): Promise<Threshold> {
  const levels = levelsOf(layer.base, v.def);
  const level = levels[Math.min(v.level, levels.length - 1)];
  if (v.def === "limits" || !hasExtremes(layer.base)) {
    return { values: new Float32Array(meta.grid.rows * meta.grid.cols).fill(level), inclusive: true };
  }
  const name = `${layer.field}_p${level}_${v.def === "month" ? iso.slice(5, 7) : "00"}`;
  return { values: (await loadClimatology(layer.store, meta, layer.field, name)).values, inclusive: false };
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
