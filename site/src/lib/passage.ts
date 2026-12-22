/**
 * What the wind and the waves did at each place during the passage of a cyclone (front CM-14).
 *
 * Rule (Danilo, 2026-12-22): the wind at a place belongs to the cyclone when the place is
 * within 1000 km of its centre at that time; where circles of two cyclones of the
 * catalogue overlap, it belongs to the nearest centre. From the 6-hourly fields of the
 * cyclone's life: the strongest wind at each place, and the hours with wind beyond the
 * place's own p95 (each time counts for 6 h, so durations come in steps of 6 h).
 *
 * Waves follow the same rule as a first approximation (Danilo, 2026-12-22). Swell that has
 * travelled farther than 1000 km, or arrives after the cyclone has gone, is left out.
 */

import type { Timestep } from "@/types/cyclone";
import { loadYearDetails } from "@/lib/dataLoader";
import { Era5Grid, Era5Meta, loadEra5Grid, nearestEra5Time, stampOf } from "@/lib/era5";
import type { OceanLayer } from "@/lib/ocean";

export const PASSAGE_KM = 1000;
const EARTH_KM = 6371;
const RAD = Math.PI / 180;

export interface Passage {
  /** Strongest value at each place; NaN where the cyclone's circle never was. */
  max: Era5Grid;
  /** Hours beyond p95; NaN as above. */
  hours: Era5Grid;
}

type Centre = { lat: number; lon: number };

/** Haversine term sin²(d / 2R), increasing with the distance d. */
const hav = (lat: number, lon: number, c: Centre) =>
  Math.sin(((lat - c.lat) * RAD) / 2) ** 2 +
  Math.cos(lat * RAD) * Math.cos(c.lat * RAD) * Math.sin(((lon - c.lon) * RAD) / 2) ** 2;

/** Adds one time to `max` and `hours` (arrays on the grid of `v`). */
export function addTime(
  max: Float32Array, hours: Float32Array, v: Era5Grid, p95: Era5Grid, own: Centre, others: Centre[], stepHours: number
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
      hours[i] = (Number.isNaN(hours[i]) ? 0 : hours[i]) + (x > p95.values[i] ? stepHours : 0);
    }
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
  layer: OceanLayer, meta: Era5Meta, p95: Era5Grid, trackId: number | string,
  timesteps: Pick<Timestep, "date" | "lat" | "lon">[]
): Promise<Passage> {
  const steps = timesteps.filter((s) => nearestEra5Time(s.date, meta) === s.date);
  if (!steps.length) throw new Error("no time of the store in this track");
  const others = await otherCentres(trackId, steps.map((s) => s.date));
  const n = p95.values.length;
  const max = new Float32Array(n).fill(NaN);
  const hours = new Float32Array(n).fill(NaN);
  // A few at a time: long tracks have more than a hundred files.
  for (let i = 0; i < steps.length; i += 6) {
    const part = steps.slice(i, i + 6);
    const grids = await Promise.all(part.map((s) => loadEra5Grid(layer.store, meta, layer.field, stampOf(s.date))));
    grids.forEach((g, k) => addTime(max, hours, g, p95, part[k], others.get(part[k].date) ?? [], meta.time.step_hours));
  }
  return { max: { ...p95, values: max }, hours: { ...p95, values: hours } };
}
