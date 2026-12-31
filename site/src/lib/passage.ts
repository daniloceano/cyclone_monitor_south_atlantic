/**
 * What the wind and the waves did at each place during the passage of a cyclone (front CM-14).
 *
 * Rule (Danilo, 2026-12-22): the wind at a place belongs to the cyclone when the place is
 * within 1000 km of its centre at that time; where circles of two cyclones of the
 * catalogue overlap, it belongs to the nearest centre. From the 6-hourly fields of the
 * cyclone's life: the strongest wind at each place, and the hours with wind beyond the
 * chosen definition of an extreme (lib/ocean.ts, loadThreshold; the default is the place's own
 * p95). Each time counts for 6 h, so durations come in steps of 6 h.
 *
 * Waves travel, so a high wave (beyond the same definition) is traced back (Danilo, 2026-12-22, as
 * a first approximation): from the place, against the mean direction, at the deep-water group
 * speed of the peak period, 0 to 72 h in steps of 6 h. It belongs to the cyclone when one of
 * these earlier places was within 1000 km of the centre at that earlier time, and no other
 * cyclone was nearer. The way back ends at land (idea I-46, Danilo, 2026-12-31): a wave that would
 * have crossed it does not count. Land is a point without water depth in the store; sea ice has
 * depth and does not end the way. Limits: direction and period describe the whole sea, not one wave
 * train; islands smaller than the grid (0.5°) are not seen; waves of systems outside the catalogue
 * can enter.
 */

import type { Timestep } from "@/types/cyclone";
import { loadYearDetails } from "@/lib/dataLoader";
import { Era5Grid, Era5Meta, loadEra5Grid, loadStatic, nearestEra5Time, stampOf } from "@/lib/era5";
import { OceanLayer, Threshold, passes } from "@/lib/ocean";

export const PASSAGE_KM = 1000;
const EARTH_KM = 6371;
const RAD = Math.PI / 180;

export interface Passage {
  /** Strongest value at each place (waves: only the high ones); NaN where nothing is the cyclone's. */
  max: Era5Grid;
  /** Hours beyond the threshold; NaN as above. */
  hours: Era5Grid;
}

type Centre = { lat: number; lon: number };

/** Haversine term sin²(d / 2R), increasing with the distance d. */
const hav = (lat: number, lon: number, c: Centre) =>
  Math.sin(((lat - c.lat) * RAD) / 2) ** 2 +
  Math.cos(lat * RAD) * Math.cos(c.lat * RAD) * Math.sin(((lon - c.lon) * RAD) / 2) ** 2;

/** Adds one time to `max` and `hours` (arrays on the grid of `v`). */
export function addTime(
  max: Float32Array, hours: Float32Array, v: Era5Grid, bound: Threshold, own: Centre, others: Centre[], stepHours: number
) {
  const limit = Math.sin(PASSAGE_KM / (2 * EARTH_KM)) ** 2;
  const reach = PASSAGE_KM / EARTH_KM / RAD;
  // Only cyclones closer than two radii can take a place from this one.
  const rivals = others.filter((o) => hav(o.lat, o.lon, own) < Math.sin(PASSAGE_KM / EARTH_KM) ** 2);
  for (let r = 0; r < v.rows; r++) {
    const lat = v.latFirst + r * v.dlat;
    if (Math.abs(lat - own.lat) > reach) continue;
    for (let c = 0; c < v.cols; c++) {
      const i = r * v.cols + c;
      const x = v.values[i];
      if (Number.isNaN(x)) continue;
      const lon = v.lonFirst + c * v.dlon;
      const h = hav(lat, lon, own);
      if (h > limit || rivals.some((o) => hav(lat, lon, o) < h)) continue;
      if (!(max[i] >= x)) max[i] = x;
      hours[i] = (Number.isNaN(hours[i]) ? 0 : hours[i]) + (passes(x, bound, i) ? stepHours : 0);
    }
  }
}

export const TRACE_HOURS = 72;
/** Deep-water group speed g·T / 4π in km/h, per second of period. */
const GROUP_KMH = (9.81 / (4 * Math.PI)) * 3.6;

export type Lag = { hours: number; own: Centre; others: Centre[] };

/** Point at angular distance d (radians) from (lat, lon) on the great circle that starts towards `from`; all in radians. */
function along(lat: number, lon: number, from: number, d: number): [number, number] {
  const la = Math.asin(Math.sin(lat) * Math.cos(d) + Math.cos(lat) * Math.sin(d) * Math.cos(from));
  return [la, lon + Math.atan2(Math.sin(from) * Math.sin(d) * Math.cos(lat), Math.cos(d) - Math.sin(lat) * Math.sin(la))];
}

/** Longest step between two looks at the way back: less than a cell of the wave grid (0.5°) down to 45° S. */
const LOOK_KM = 25;

/** The way back over `d` meets no land; outside the grid nothing is known, and it goes on. */
function clearOfLand(depth: Era5Grid, lat: number, lon: number, from: number, d: number): boolean {
  const n = Math.ceil((d * EARTH_KM) / LOOK_KM);
  for (let k = 1; k <= n; k++) {
    const [la, lo] = along(lat, lon, from, (d * k) / n);
    const r = Math.round((la / RAD - depth.latFirst) / depth.dlat);
    const c = Math.round((lo / RAD - depth.lonFirst) / depth.dlon);
    if (r < 0 || r >= depth.rows || c < 0 || c >= depth.cols) continue;
    if (Number.isNaN(depth.values[r * depth.cols + c])) return false;
  }
  return true;
}

/**
 * Adds one time of the waves: `lags` are the cyclone's centres 0 to 72 h before it. `depth` (NaN on
 * land) ends the way back at land; null, for a store without it, ignores land.
 */
export function addWaveTime(
  max: Float32Array, hours: Float32Array, hs: Era5Grid, tp: Era5Grid, mwd: Era5Grid, bound: Threshold, lags: Lag[], stepHours: number,
  depth: Era5Grid | null = null
) {
  const limit = Math.sin(PASSAGE_KM / (2 * EARTH_KM)) ** 2;
  for (let i = 0; i < hs.values.length; i++) {
    const x = hs.values[i];
    if (!passes(x, bound, i) || Number.isNaN(tp.values[i]) || Number.isNaN(mwd.values[i])) continue;
    const lat = (hs.latFirst + Math.floor(i / hs.cols) * hs.dlat) * RAD;
    const lon = (hs.lonFirst + (i % hs.cols) * hs.dlon) * RAD;
    const from = mwd.values[i] * RAD;
    const mine = lags.some((l) => {
      const d = (GROUP_KMH * tp.values[i] * l.hours) / EARTH_KM;
      const [la, lo] = along(lat, lon, from, d);
      const h = hav(la / RAD, lo / RAD, l.own);
      return h <= limit && !l.others.some((o) => hav(la / RAD, lo / RAD, o) < h) && (!depth || clearOfLand(depth, lat, lon, from, d));
    });
    if (!mine) continue;
    if (!(max[i] >= x)) max[i] = x;
    hours[i] = (Number.isNaN(hours[i]) ? 0 : hours[i]) + stepHours;
  }
}

/** Centres of the catalogue's other cyclones at the given times. */
async function otherCentres(trackId: number | string, dates: string[]): Promise<Map<string, Centre[]>> {
  const first = Number(dates[0].slice(0, 4));
  const last = Number(dates[dates.length - 1].slice(0, 4));
  // Files are by year of genesis; a cyclone born in December can still be there in January.
  const years = new Set([first, last]);
  if (dates[0].slice(5, 7) === "01") years.add(first - 1);
  const out = new Map<string, Centre[]>(dates.map((d) => [d, []]));
  for (const y of years) {
    const details = await loadYearDetails(y).catch(() => null); // no file before the first year
    for (const [id, track] of Object.entries(details?.tracks ?? {})) {
      if (id === String(trackId)) continue;
      for (const s of track.timesteps) out.get(s.date)?.push(s);
    }
  }
  return out;
}

export async function loadPassage(
  layer: OceanLayer, meta: Era5Meta, boundAt: (iso: string) => Promise<Threshold>, trackId: number | string,
  timesteps: Pick<Timestep, "date" | "lat" | "lon">[]
): Promise<Passage> {
  const steps = timesteps.filter((s) => nearestEra5Time(s.date, meta) === s.date);
  if (!steps.length) throw new Error("no time of the store in this track");
  const step = meta.time.step_hours;
  const others = await otherCentres(trackId, steps.map((s) => s.date));
  const g0 = meta.grid;
  const n = g0.rows * g0.cols;
  const max = new Float32Array(n).fill(NaN);
  const hours = new Float32Array(n).fill(NaN);
  const grid = (values: Float32Array): Era5Grid => ({
    values, rows: g0.rows, cols: g0.cols, latFirst: g0.lat_first, lonFirst: g0.lon_first, dlat: g0.dlat, dlon: g0.dlon,
  });
  if (layer.base === "waves") {
    const ms = (iso: string) => Date.parse(`${iso}Z`);
    const depth = meta.static?.depth ? await loadStatic("waves", meta, "depth") : null;
    const own = new Map(steps.map((s) => [ms(s.date), s]));
    const times: string[] = [];
    for (let t = ms(steps[0].date); t <= ms(steps[steps.length - 1].date) + TRACE_HOURS * 3.6e6; t += step * 3.6e6) {
      const iso = nearestEra5Time(new Date(t).toISOString().slice(0, 19), meta);
      if (iso && ms(iso) === t) times.push(iso);
    }
    for (let i = 0; i < times.length; i += 6) {
      const part = times.slice(i, i + 6);
      const grids = await Promise.all(
        part.map((d) => Promise.all(["hs", "tp", "mwd"].map((f) => loadEra5Grid(layer.store, meta, f, stampOf(d)))))
      );
      const bounds = await Promise.all(part.map(boundAt));
      grids.forEach(([hs, tp, mwd], k) => {
        const lags: Lag[] = [];
        for (let h = 0; h <= TRACE_HOURS; h += step) {
          const c = own.get(ms(part[k]) - h * 3.6e6);
          if (c) lags.push({ hours: h, own: c, others: others.get(c.date) ?? [] });
        }
        addWaveTime(max, hours, hs, tp, mwd, bounds[k], lags, step, depth);
      });
    }
    return { max: grid(max), hours: grid(hours) };
  }
  // A few at a time: long tracks have more than a hundred files.
  for (let i = 0; i < steps.length; i += 6) {
    const part = steps.slice(i, i + 6);
    const grids = await Promise.all(part.map((s) => loadEra5Grid(layer.store, meta, layer.field, stampOf(s.date))));
    const bounds = await Promise.all(part.map((s) => boundAt(s.date)));
    grids.forEach((g, k) => addTime(max, hours, g, bounds[k], part[k], others.get(part[k].date) ?? [], step));
  }
  return { max: grid(max), hours: grid(hours) };
}
