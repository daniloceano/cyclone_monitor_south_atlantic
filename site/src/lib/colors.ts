/**
 * Colour scales: per-track intensity bands (map) and wind quadrant bands (panel).
 *
 * Every scale is DISCRETE (banded), never a continuous ramp (Danilo, 2026-12-18,
 * front CM-09). A value is drawn in the colour of the band it falls in, and the
 * legend shows exactly those bands.
 *
 * ## Track intensity bands
 *
 * Tracks are coloured by their peak in the ACTIVE display variable — central
 * relative vorticity (×10⁻⁵ s⁻¹), 10 m wind or 100 m wind (m s⁻¹) — using that
 * variable's own quantile thresholds, pre-computed in the site data build and
 * stored in `summary.json` under `display_variables[v].quantile_thresholds`.
 * The intensity filter reads the same object, which is what guarantees the map
 * and the filter can never describe different quantities. The scale is global
 * across the dataset, not recomputed for the filtered subset.
 *
 *   gray  : below p10, or no value for this variable
 *   band 1: p10 ≤ v < p25      band 4: p75 ≤ v < p90
 *   band 2: p25 ≤ v < p50      band 5: p90 ≤ v < p95
 *   band 3: p50 ≤ v < p75      band 6: v ≥ p95
 *
 * ## Palettes
 *
 * - Wind (10 m and 100 m): `EXTREMES_COLORS` of the cyclone report
 *   (github.com/daniloceano/relatorio_ciclones_irb,
 *   `scripts/comum/figure_style.py`), the scale used there for every wind speed
 *   and number-of-hits figure. Nine colours; the six track bands sample it
 *   evenly (linear interpolation, as that repository does for its discrete maps).
 * - Vorticity: *lapaz* from Crameri's Scientific Colour Maps v9.0
 *   (Crameri 2018, doi:10.5281/zenodo.1243862, MIT licence), REVERSED so that
 *   light = weak and dark blue = strong, sampled between 15 % and 100 % of the
 *   reversed map so the weakest band is not almost white on the base map. Values
 *   from `cmcrameri` 2.0.2, `cmaps/lapaz.txt`. Only the direction of the colour
 *   map is reversed: the stored vorticity is a magnitude, positive for Southern
 *   Hemisphere cyclones, and neither its sign nor its unit is changed.
 */

import { DisplayVariableInfo, QuantileThresholds } from "@/types/cyclone";

/** Below p10, or no value for the active variable (Tailwind gray-400). */
export const COLOR_BELOW = "#9ca3af";

/** The cyclone report's wind / hits palette, weakest to strongest (9 colours). */
export const WIND_PALETTE: readonly string[] = [
  "#ffeda0",
  "#fed976",
  "#feb24c",
  "#fd8d3c",
  "#fc4e2a",
  "#e31a1c",
  "#bd0026",
  "#800026",
  "#4a0066",
];

/** WIND_PALETTE sampled at 6 evenly spaced points (linear interpolation). */
const WIND_TRACK_BANDS = ["#ffeda0", "#fec25d", "#fd8038", "#e8241f", "#a50026", "#4a0066"];

/** Crameri lapaz reversed, 6 samples between 15 % and 100 %. */
const VORTICITY_TRACK_BANDS = ["#e5cba2", "#9bae83", "#57a09c", "#307da1", "#264b8b", "#1f0b57"];

/** One band of a discrete scale: lower ≤ v < upper (upper null = open-ended). */
export interface ColourBand {
  lower: number;
  upper: number | null;
  color: string;
  /** Short name of the band's lower edge, e.g. "p25". */
  name: string;
}

/** Track band colours for a display variable (by the field it reads). */
export function trackPalette(field: DisplayVariableInfo["field"]): readonly string[] {
  return field === "max_vor42" ? VORTICITY_TRACK_BANDS : WIND_TRACK_BANDS;
}

/** The six coloured track bands, from the variable's quantile thresholds. */
export function intensityBands(
  thresholds: QuantileThresholds,
  field: DisplayVariableInfo["field"]
): ColourBand[] {
  const palette = trackPalette(field);
  const edges: [string, number][] = [
    ["p10", thresholds.p10],
    ["p25", thresholds.p25],
    ["p50", thresholds.p50],
    ["p75", thresholds.p75],
    ["p90", thresholds.p90],
    ["p95", thresholds.p95],
  ];
  return edges.map(([name, lower], i) => ({
    name,
    lower,
    upper: i + 1 < edges.length ? edges[i + 1][1] : null,
    color: palette[i],
  }));
}

/**
 * Colour for a track's peak value in the active display variable.
 *
 * A cyclone with no value for the active variable is drawn in the same gray as
 * the low tail rather than hidden: it is present, just not measured here.
 */
export function getIntensityColor(
  value: number | undefined,
  thresholds: QuantileThresholds,
  field: DisplayVariableInfo["field"]
): string {
  if (value === undefined || value === null || !Number.isFinite(value)) {
    return COLOR_BELOW;
  }
  if (value < thresholds.p10) return COLOR_BELOW;
  const bands = intensityBands(thresholds, field);
  for (let i = bands.length - 1; i >= 0; i--) {
    if (value >= bands[i].lower) return bands[i].color;
  }
  return COLOR_BELOW;
}

// ── Wind quadrant bands ──────────────────────────────────────────────────────

/**
 * Nine equal wind bands starting at 0, one per WIND_PALETTE colour, with a
 * whole-number step of ceil(scaleMax / 9) m s⁻¹, so the legend edges are round
 * and the top band reaches the scale maximum.
 *
 * @param scaleMax dataset-wide maximum of the active level and statistic
 *                 (never a local or per-timestep maximum).
 */
export function windBands(scaleMax: number): ColourBand[] {
  const n = WIND_PALETTE.length;
  const step = Number.isFinite(scaleMax) && scaleMax > 0 ? Math.max(1, Math.ceil(scaleMax / n)) : 6;
  return WIND_PALETTE.map((color, i) => ({
    lower: i * step,
    upper: i + 1 < n ? (i + 1) * step : null,
    color,
    name: `${i * step}`,
  }));
}

/** Colour of a wind speed (m s⁻¹) on the banded scale of `scaleMax`. */
export function getWindColor(value: number, scaleMax: number): string {
  const bands = windBands(scaleMax);
  if (!Number.isFinite(value)) return bands[0].color;
  for (let i = bands.length - 1; i >= 0; i--) {
    if (value >= bands[i].lower) return bands[i].color;
  }
  return bands[0].color;
}

/** Rank labels, strongest first. */
export type QuantileRank =
  | "top 5%"
  | "top 10%"
  | "top 25%"
  | "top 50%"
  | "bottom 50%";

/**
 * Where a value sits in the distribution of the active display variable.
 *
 * Derived here rather than baked into summary.json because the answer depends
 * on which variable is active: a cyclone in the top 5% by vorticity need not be
 * in the top 5% by 10 m wind. Computing it from the same thresholds the colour
 * bands use keeps the rank and the colour consistent by construction.
 */
export function quantileRank(
  value: number | undefined,
  thresholds: QuantileThresholds
): QuantileRank | null {
  if (value === undefined || value === null || !Number.isFinite(value)) {
    return null;
  }
  if (value >= thresholds.p95) return "top 5%";
  if (value >= thresholds.p90) return "top 10%";
  if (value >= thresholds.p75) return "top 25%";
  if (value >= thresholds.p50) return "top 50%";
  return "bottom 50%";
}
