/**
 * ERA5 fields around the open cyclone (front CM-11).
 *
 * The catalogue keeps ONE regional store for its whole time range (not a crop per
 * cyclone): every 6 h, 8 fields, band 90° S – 20° N, all longitudes, on the 0.703125°
 * grid of the public ARCO-ERA5 copy (WeatherBench 2 conservative regrid of ERA5
 * 0.25°). See south-atlantic-cyclone-catalogue, docs/era5.md.
 *
 * File format "i16-delta-gzip/1", one file per field and time,
 * era5/{field}/{YYYY}/{YYYYMMDDHH}.i16.gz:
 *   gzip of rows × cols int16 little-endian, row 0 north, column j at j·dlon °E;
 *   each row holds its first code then neighbour differences (wrapping int16);
 *   value = offset + step · code, code −32768 = no data.
 * The grid, offsets, steps and units are in era5/meta.json.
 *
 * Only the times of the open cyclone are fetched; each file is ≈ 30–60 kB.
 */

import { JET_PALETTE, WIND_PALETTE } from "@/lib/colors";

export interface Era5FieldMeta {
  label: string;
  units: string;
  offset: number;
  step: number;
  nodata: number;
  level_hPa: number | null;
}

export interface Era5Meta {
  format: string;
  /** Fields that do not change with time: {store}/static/{field}.i16.gz. */
  static?: Record<string, Era5FieldMeta>;
  /** Only in a store with scattered times: the times it has (ISO, UTC, no zone). */
  times?: string[];
  time: { start: string; end: string; step_hours: number };
  grid: {
    rows: number;
    cols: number;
    lat_first: number;
    lat_last: number;
    dlat: number;
    lon_first: number;
    dlon: number;
  };
  fields: Record<string, Era5FieldMeta>;
}

/** A decoded field: values in the field's units, NaN = no data. */
export interface Era5Grid {
  values: Float32Array;
  rows: number;
  cols: number;
  latFirst: number;
  dlat: number; // negative (north → south)
  lonFirst: number;
  dlon: number;
}

const ROOT = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/**
 * "main": the catalogue's store, 0.7°, every 6 h. "notable": the published times of the
 * gallery's cases at 0.25° (front CM-12, scripts/build_notable_layers.py); same fields and
 * format, regional grid, with no data far from the case.
 */
export type Era5Store = "main" | "notable" | "wind025" | "waves" | "sst";
const BASE: Record<Era5Store, string> = {
  main: `${ROOT}/data/era5`,
  notable: `${ROOT}/notable/era5`,
  // Front CM-14 (lib/ocean.ts): same format, each with its own grid and times.
  wind025: `${ROOT}/data/wind025`,
  waves: `${ROOT}/data/waves`,
  sst: `${ROOT}/data/sst`,
};

const metaCache: Partial<Record<Era5Store, Promise<Era5Meta | null>>> = {};
/** meta.json of a store, or null when the build has no ERA5 fields. */
export function loadEra5Meta(store: Era5Store): Promise<Era5Meta | null> {
  let meta = metaCache[store];
  if (!meta) {
    meta = metaCache[store] = fetch(`${BASE[store]}/meta.json`)
      .then((r) => (r.ok ? (r.json() as Promise<Era5Meta>) : null))
      .then((m) => (m && m.format === "i16-delta-gzip/1" ? m : null))
      .catch(() => null);
  }
  return meta;
}

/** YYYYMMDDHH of an ISO time (stored without zone, UTC). */
export const stampOf = (iso: string) =>
  `${iso.slice(0, 4)}${iso.slice(5, 7)}${iso.slice(8, 10)}${iso.slice(11, 13)}`;

export function era5Url(store: Era5Store, field: string, stamp: string): string {
  return `${BASE[store]}/${field}/${stamp.slice(0, 4)}/${stamp}.i16.gz`;
}

const isoMs = (iso: string) => Date.parse(iso.endsWith("Z") ? iso : `${iso}Z`);

/**
 * The ERA5 time (ISO, UTC, no zone) nearest a timestep, or null outside the store.
 * Timesteps are hourly; fields are 6-hourly, so the gap is at most 3 h.
 */
export function nearestEra5Time(iso: string, meta: Era5Meta): string | null {
  if (meta.times) return meta.times.includes(iso) ? iso : null;
  const stepMs = meta.time.step_hours * 3.6e6;
  const t0 = isoMs(meta.time.start);
  const t1 = isoMs(meta.time.end);
  const t = isoMs(iso);
  const k = Math.round((t - t0) / stepMs);
  const tk = t0 + k * stepMs;
  if (tk < t0 || tk > t1) return null;
  return new Date(tk).toISOString().slice(0, 19);
}

/**
 * The timesteps to go to for the previous and the next field of a store: the distinct field
 * times of the track, each at the timestep nearest to it. Null when there is none.
 */
export function neighbourFields(
  dates: string[],
  meta: Era5Meta,
  selected: string
): { prev: number | null; next: number | null } {
  const stops: { time: string; index: number; gap: number }[] = [];
  dates.forEach((d, index) => {
    const time = nearestEra5Time(d, meta);
    if (!time) return;
    const gap = Math.abs(isoMs(time) - isoMs(d));
    const last = stops[stops.length - 1];
    if (last?.time !== time) stops.push({ time, index, gap });
    else if (gap < last.gap) Object.assign(last, { index, gap });
  });
  const now = nearestEra5Time(selected, meta) ?? selected;
  return {
    prev: stops.filter((s) => s.time < now).pop()?.index ?? null,
    next: stops.find((s) => s.time > now)?.index ?? null,
  };
}

/** Inflate (when the server has not already) and undo the row differences. */
export function decodeBody(bytes: Uint8Array, meta: Era5Meta, f: Era5FieldMeta): Era5Grid {
  const { rows, cols } = meta.grid;
  if (bytes.length !== rows * cols * 2) {
    throw new Error(`expected ${rows * cols * 2} bytes, got ${bytes.length}`);
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const values = new Float32Array(rows * cols);
  for (let r = 0; r < rows; r++) {
    let code = 0;
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const d = view.getInt16(i * 2, true);
      code = c === 0 ? d : ((code + d + 32768) & 0xffff) - 32768;
      values[i] = code === f.nodata ? NaN : f.offset + f.step * code;
    }
  }
  return {
    values,
    rows,
    cols,
    latFirst: meta.grid.lat_first,
    dlat: meta.grid.dlat,
    lonFirst: meta.grid.lon_first,
    dlon: meta.grid.dlon,
  };
}

async function inflate(buf: ArrayBuffer): Promise<Uint8Array> {
  let bytes = new Uint8Array(buf);
  // gzip magic: inflate here (a server sending Content-Encoding: gzip has done it already)
  if (bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b) {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  }
  return bytes;
}

const gridCache = new Map<string, Promise<Era5Grid>>();
const CACHE_MAX = 160;

/** One field at one time (cached; failures are not cached). */
export function loadEra5Grid(
  store: Era5Store,
  meta: Era5Meta,
  field: string,
  stamp: string
): Promise<Era5Grid> {
  return loadGridFile(era5Url(store, field, stamp), meta, field);
}

/** A file of a store's climatology, on the grid and with the packing of `field`. */
export const loadClimatology = (store: Era5Store, meta: Era5Meta, field: string, name: string) =>
  loadGridFile(`${BASE[store]}/climatology/${name}.i16.gz`, meta, field);

/** A field that does not change with time. */
export const loadStatic = (store: Era5Store, meta: Era5Meta, field: string) =>
  loadGridFile(`${BASE[store]}/static/${field}.i16.gz`, meta, field);

function loadGridFile(key: string, meta: Era5Meta, field: string): Promise<Era5Grid> {
  const hit = gridCache.get(key);
  if (hit) return hit;
  const f = meta.fields[field] ?? meta.static?.[field];
  if (!f) return Promise.reject(new Error(`unknown field ${field}`));
  const p = fetch(key)
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.arrayBuffer();
    })
    .then(inflate)
    .then((b) => decodeBody(b, meta, f));
  p.catch(() => gridCache.delete(key));
  gridCache.set(key, p);
  if (gridCache.size > CACHE_MAX) gridCache.delete(gridCache.keys().next().value as string);
  return p;
}

/** The grid goes round the globe, so its columns wrap (the gallery's store is regional). */
export const isGlobal = (g: Era5Grid) => Math.abs(g.cols * g.dlon - 360) < 1e-6;

/**
 * Bilinear value at (lat, lon); lon in any range (wrapped onto the grid's 0–360°).
 * NaN outside the band or next to no data.
 */
export function sample(g: Era5Grid, lat: number, lon: number): number {
  const y = (lat - g.latFirst) / g.dlat;
  if (y < 0 || y > g.rows - 1) return NaN;
  let x = (lon - g.lonFirst) / g.dlon;
  if (isGlobal(g)) x = ((x % g.cols) + g.cols) % g.cols;
  else {
    x = (((x * g.dlon) % 360) + 360) % 360 / g.dlon;
    if (x >= g.cols - 1) return NaN;
  }
  const r0 = Math.min(g.rows - 2, Math.floor(y));
  const c0 = Math.floor(x);
  const c1 = (c0 + 1) % g.cols;
  const fy = y - r0;
  const fx = x - c0;
  const v = g.values;
  const a = v[r0 * g.cols + c0];
  const b = v[r0 * g.cols + c1];
  const c = v[(r0 + 1) * g.cols + c0];
  const d = v[(r0 + 1) * g.cols + c1];
  return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
}

// ── Layers shown ─────────────────────────────────────────────────────────────

export type Era5LayerId = "surface" | "z500" | "jet250";
/** Everything that can be drawn as a field on the map, one at a time ("off" = none). */
export type FieldLayerId = Era5LayerId | "wind" | "windx" | "waves" | "wavesx" | "period" | "energy" | "sst";
export const FIELD_LAYERS: FieldLayerId[] = ["surface", "z500", "jet250", "wind", "windx", "waves", "wavesx", "period", "energy", "sst"];

export interface WindBands {
  /** Lower edge of the first band (m s⁻¹); below it nothing is shaded. */
  start: number;
  /** Band width (m s⁻¹). */
  step: number;
  /** One colour per band; the last is open-ended. */
  colors: readonly string[];
}

/** What a layer draws; its names are interface text (i18n, era5.layers). */
export interface Era5Layer {
  id: Era5LayerId;
  u: string;
  v: string;
  /** Field drawn as contour lines, its interval and the unit shown. */
  contour?: { field: string; interval: number; emphasise?: number; unitScale: number; unit: string };
  wind: WindBands;
}

export const ERA5_LAYERS: Era5Layer[] = [
  {
    id: "surface",
    u: "u10",
    v: "v10",
    contour: { field: "msl", interval: 4, emphasise: 1000, unitScale: 1, unit: "hPa" },
    wind: { start: 10, step: 5, colors: WIND_PALETTE },
  },
  {
    id: "z500",
    u: "u500",
    v: "v500",
    contour: { field: "z500", interval: 60, emphasise: 5640, unitScale: 0.1, unit: "dam" },
    wind: { start: 20, step: 10, colors: WIND_PALETTE },
  },
  {
    id: "jet250",
    u: "u250",
    v: "v250",
    wind: { start: 40, step: 10, colors: JET_PALETTE },
  },
];

/** Band index of a speed, −1 below the first band. */
export function windBand(speed: number, b: WindBands): number {
  if (!(speed >= b.start)) return -1;
  return Math.min(b.colors.length - 1, Math.floor((speed - b.start) / b.step));
}

export function windBandsLegend(b: WindBands): { color: string; label: string }[] {
  return b.colors.map((color, i) => {
    const lo = b.start + i * b.step;
    return { color, label: i === b.colors.length - 1 ? `≥ ${lo}` : `${lo}–${lo + b.step}` };
  });
}

/** Meteorological wind direction (degrees, where the wind comes FROM). */
export function windFrom(u: number, v: number): number {
  return ((Math.atan2(-u, -v) * 180) / Math.PI + 360) % 360;
}

const COMPASS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
export const compass = (deg: number) => COMPASS[Math.round(deg / 45) % 8];

// ── Contours (marching squares on a regular lat-lon window) ─────────────────

/**
 * Segments of the iso-lines of a gridded window (values[r][c], r north → south),
 * returned in grid coordinates (fractional row, column). Saddles are split by
 * the cell mean. Lines are drawn as segments; no smoothing.
 */
export function contourSegments(
  vals: Float32Array,
  rows: number,
  cols: number,
  level: number
): number[] {
  const out: number[] = [];
  const at = (r: number, c: number) => vals[r * cols + c];
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = at(r, c);
      const b = at(r, c + 1);
      const d = at(r + 1, c);
      const e = at(r + 1, c + 1);
      if (Number.isNaN(a) || Number.isNaN(b) || Number.isNaN(d) || Number.isNaN(e)) continue;
      const idx = (a >= level ? 8 : 0) | (b >= level ? 4 : 0) | (e >= level ? 2 : 0) | (d >= level ? 1 : 0);
      if (idx === 0 || idx === 15) continue;
      const t = (p: number, q: number) => (level - p) / (q - p);
      // Edge points: top (a→b), right (b→e), bottom (d→e), left (a→d)
      const top: [number, number] = [r, c + t(a, b)];
      const right: [number, number] = [r + t(b, e), c + 1];
      const bottom: [number, number] = [r + 1, c + t(d, e)];
      const left: [number, number] = [r + t(a, d), c];
      const seg = (p: [number, number], q: [number, number]) => out.push(p[0], p[1], q[0], q[1]);
      const centreHigh = (a + b + d + e) / 4 >= level;
      switch (idx) {
        case 1: case 14: seg(left, bottom); break;
        case 2: case 13: seg(bottom, right); break;
        case 3: case 12: seg(left, right); break;
        case 4: case 11: seg(top, right); break;
        case 6: case 9: seg(top, bottom); break;
        case 7: case 8: seg(left, top); break;
        case 5: // a low, b high, e low, d high
          if (centreHigh) { seg(left, top); seg(bottom, right); } else { seg(left, bottom); seg(top, right); }
          break;
        case 10: // a high, b low, e high, d low
          if (centreHigh) { seg(left, bottom); seg(top, right); } else { seg(left, top); seg(bottom, right); }
          break;
      }
    }
  }
  return out;
}

/** Contour levels (multiples of the interval) spanning the window's values. */
export function contourLevels(vals: Float32Array, interval: number): number[] {
  let lo = Infinity;
  let hi = -Infinity;
  for (const v of vals) {
    if (Number.isNaN(v)) continue;
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  if (!Number.isFinite(lo)) return [];
  const out: number[] = [];
  for (let l = Math.ceil(lo / interval) * interval; l <= hi; l += interval) out.push(l);
  return out;
}
