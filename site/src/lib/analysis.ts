/**
 * Maps and statistics (front CM-13), computed in the browser from one compact file with the
 * positions of every cyclone (scripts/build_analysis.py, site/public/analysis/).
 *
 * How things are counted (definitions shown to the reader in i18n/analysis and in About):
 *   passage   a cyclone passes a place when its centre comes within the chosen distance of it. It
 *             counts ONCE per place, however long it stays or however often it comes back. The map
 *             asks this at every grid point, so the value of the map and of a click agree;
 *   genesis   first position within the distance; lysis: last position within it; peak: position of the
 *             highest vorticity (the first one, if equal) within it;
 *   rate      cyclones divided by the number of genesis years in the filter. Circles have the same
 *             area at every latitude, so no other normalisation is needed;
 *   phase     with a phase chosen, only the positions in that phase count;
 *   scope     hours of a cyclone that enter the statistics: the whole life, one phase, the hours near a
 *             place, or a phase near a place. Highest and mean values are taken inside it.
 * Positions are kept every 3 h; between them the centre moves on a straight line, hour by hour, and
 * takes the phase of the nearest stored position (accuracy: docs/live/CM-13/TASKS.md, F1).
 *
 * No import with a value from "@/": tests/analysis.test.mjs runs this file directly in Node.
 */

export const LETTER_PHASE = { I: "incipient", G: "intensification", M: "mature", D: "decay", R: "residual" } as const;
export type PhaseLetter = keyof typeof LETTER_PHASE;
/** The four traditional phases, once each and in order. */
export const CLASSIC_SEQUENCE = "IGMD";

interface Meta {
  format: string;
  sha256: string;
  data_generated: string;
  bytes: number;
  step_hours: number;
  scale: { lon: number; lat: number; vor: number; wind: number };
  phases: string[];
  sequences: string[];
  columns: { name: string; type: "uint32" | "uint16" | "int16" | "int8"; length: number; split?: boolean }[];
}

/** Every cyclone, in columns. Positions of cyclone k are first[k] … first[k + 1] − 1. */
export interface Tracks {
  stepHours: number;
  phases: string[];
  sequences: string[];
  /** Catalogue id → index of the cyclone in the columns. */
  index: Map<number, number>;
  id: Int32Array;
  /** Hours since 1970-01-01 UTC. */
  start: Int32Array;
  /** Hours. */
  duration: Int32Array;
  /** Length of the hourly track, km. */
  distance: Int32Array;
  /** Where the cyclone goes to, degrees clockwise from north. */
  direction: Int32Array;
  /** Index in `sequences`. */
  sequence: Int32Array;
  first: Int32Array;
  /** Continuous longitude (may pass ±180°), degrees. */
  lon: Float32Array;
  lat: Float32Array;
  /** 850 hPa vorticity, T42, ×10⁻⁵ s⁻¹ (magnitude, as stored). */
  vor: Float32Array;
  /** Highest 10 m wind within 6° of the centre, m/s. */
  wind: Float32Array;
  phase: Uint8Array;
}

/**
 * Values around the centre at each stored position (scripts/build_analysis_fields.py), NaN without data:
 * highest 10 m wind (m/s) and significant wave height (m) within `km`, and sea temperature under the centre (°C).
 */
export interface Fields {
  km: number;
  wind: Float32Array;
  hs: Float32Array;
  sst: Float32Array;
}

interface FieldsMeta {
  format: string;
  tracks_sha256: string;
  radius_km: number;
  nodata: number;
  fields: { name: "wind" | "hs" | "sst"; offset: number; step: number }[];
}

export function decodeFields(bytes: Uint8Array, meta: FieldsMeta, tracksSha: string, positions: number): Fields {
  if (meta.format !== "cm13-fields/1") throw new Error(`unknown format ${meta.format}`);
  if (meta.tracks_sha256 !== tracksSha || bytes.length !== positions * meta.fields.length)
    throw new Error("the fields belong to other tracks");
  const out: Record<string, Float32Array> = {};
  meta.fields.forEach(({ name, offset, step }, j) => {
    const v = (out[name] = new Float32Array(positions));
    let code = 0;
    for (let i = 0; i < positions; i++) {
      code = (code + bytes[j * positions + i]) & 255;
      v[i] = code === meta.nodata ? NaN : offset + step * code;
    }
  });
  return { km: meta.radius_km, wind: out.wind, hs: out.hs, sst: out.sst };
}

const SIZE = { uint32: 4, uint16: 2, int16: 2, int8: 1 };

export function decodeTracks(bytes: Uint8Array, meta: Meta): Tracks {
  if (meta.format !== "cm13-tracks/1") throw new Error(`unknown format ${meta.format}`);
  if (bytes.length !== meta.bytes) throw new Error(`expected ${meta.bytes} bytes, got ${bytes.length}`);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const col: Record<string, Int32Array> = {};
  let at = 0;
  for (const c of meta.columns) {
    const n = c.length;
    const out = new Int32Array(n);
    for (let i = 0; i < n; i++) {
      if (c.split) out[i] = ((bytes[at + i] | (bytes[at + n + i] << 8)) << 16) >> 16;
      else if (c.type === "uint32") out[i] = view.getUint32(at + 4 * i, true);
      else if (c.type === "uint16") out[i] = view.getUint16(at + 2 * i, true);
      else if (c.type === "int16") out[i] = view.getInt16(at + 2 * i, true);
      else out[i] = view.getInt8(at + i);
    }
    col[c.name] = out;
    at += n * SIZE[c.type];
  }
  const count = col.id.length;
  const first = new Int32Array(count + 1);
  for (let k = 0; k < count; k++) first[k + 1] = first[k] + col.n[k];
  /** Undoes the differences inside each cyclone. */
  const restore = (name: string, scale: number) => {
    const d = col[name];
    const out = new Float32Array(d.length);
    for (let k = 0; k < count; k++) {
      let v = 0;
      for (let i = first[k]; i < first[k + 1]; i++) out[i] = (v += d[i]) / scale;
    }
    return out;
  };
  const index = new Map<number, number>();
  col.id.forEach((id, k) => index.set(id, k));
  return {
    stepHours: meta.step_hours,
    phases: meta.phases,
    sequences: meta.sequences,
    index,
    id: col.id,
    start: col.start,
    duration: col.duration,
    distance: col.distance,
    direction: col.direction,
    sequence: col.sequence,
    first,
    lon: restore("lon", meta.scale.lon),
    lat: restore("lat", meta.scale.lat),
    vor: restore("vor", meta.scale.vor),
    wind: restore("wind", meta.scale.wind),
    phase: Uint8Array.from(restore("phase", 1)),
  };
}

const BASE = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/analysis`;
async function get(name: string): Promise<Response> {
  const r = await fetch(`${BASE}/${name}`);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r;
}
/** A gzip file; a server that sends Content-Encoding: gzip has already inflated it. */
async function inflated(name: string): Promise<Uint8Array> {
  const bytes = new Uint8Array(await (await get(name)).arrayBuffer());
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b || bytes[2] !== 8) return bytes;
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

let metaCache: Promise<Meta> | null = null;
const loadMeta = () => (metaCache ??= get("meta.json").then((r) => r.json() as Promise<Meta>));
let cache: Promise<Tracks> | null = null;
export function loadTracks(): Promise<Tracks> {
  cache ??= Promise.all([loadMeta(), inflated("tracks.bin.gz")]).then(([meta, bytes]) => decodeTracks(bytes, meta));
  cache.catch(() => (cache = metaCache = null)); // try again next time
  return cache;
}

let fieldsCache: Promise<Fields | null> | null = null;
/** Null when the files are absent or belong to other tracks: the page then leaves their charts out. */
export function loadFields(): Promise<Fields | null> {
  fieldsCache ??= Promise.all([
    loadMeta(), loadTracks(), get("fields.json").then((r) => r.json() as Promise<FieldsMeta>), inflated("fields.bin.gz"),
  ])
    .then(([meta, tracks, info, bytes]) => decodeFields(bytes, info, meta.sha256, tracks.lon.length))
    .catch(() => null);
  return fieldsCache;
}

// ─── Geometry ─────────────────────────────────────────────────────────────────

const EARTH_KM = 6371;
const RAD = Math.PI / 180;

export function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const h =
    Math.sin(((lat2 - lat1) * RAD) / 2) ** 2 +
    Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.sin(((lon2 - lon1) * RAD) / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Calls back at every hour of cyclone k (positions between the stored ones on a straight line). */
function eachHour(
  t: Tracks, k: number, visit: (lat: number, lon: number, hour: number, stored: number) => boolean | void
): void {
  const a = t.first[k];
  const b = t.first[k + 1] - 1;
  for (let i = a; i <= b; i++) {
    const hour = i === b ? t.duration[k] : (i - a) * t.stepHours;
    if (visit(t.lat[i], t.lon[i], hour, i)) return;
    if (i === b) return;
    const gap = Math.min(t.stepHours, t.duration[k] - hour);
    for (let s = 1; s < gap; s++) {
      const f = s / gap;
      const near = f <= 0.5 ? i : i + 1;
      if (visit(t.lat[i] + f * (t.lat[i + 1] - t.lat[i]), t.lon[i] + f * (t.lon[i + 1] - t.lon[i]), hour + s, near)) return;
    }
  }
}

// ─── Density maps ─────────────────────────────────────────────────────────────

export type DensityKind = "track" | "genesis" | "peak" | "lysis";
export const DENSITY_KINDS: DensityKind[] = ["track", "genesis", "peak", "lysis"];
/** Stored position of a genesis, of the highest vorticity or of a lysis. */
function eventAt(t: Tracks, k: number, kind: Exclude<DensityKind, "track">): number {
  const a = t.first[k];
  const b = t.first[k + 1] - 1;
  if (kind !== "peak") return kind === "genesis" ? a : b;
  let best = a;
  for (let i = a + 1; i <= b; i++) if (t.vor[i] > t.vor[best]) best = i;
  return best;
}
/** Hours from the genesis to stored position i of cyclone k. */
const hourOf = (t: Tracks, k: number, i: number) => Math.min(t.duration[k], (i - t.first[k]) * t.stepHours);

/** Distances offered, km. */
export const DISTANCES = [100, 250, 500, 1000];
export const DEFAULT_KM = 500;

/** Points where the map is computed: every degree over the South Atlantic and around it. */
export const GRID = { south: -75, north: -5, west: -90, east: 40, step: 1 };
export const GRID_ROWS = (GRID.north - GRID.south) / GRID.step + 1;
export const GRID_COLS = (GRID.east - GRID.west) / GRID.step + 1;

/**
 * Counter of cyclones at each grid point (row 0 = south): `add(k)` counts one cyclone. `phase` is
 * an index in `t.phases`, or null for the whole life; it only matters for passages.
 */
function counter(t: Tracks, kind: DensityKind, km: number, phase: number | null, weight?: (k: number) => number) {
  const out = new Float32Array(GRID_ROWS * GRID_COLS);
  const squares = new Float32Array(weight ? out.length : 0);
  let w1 = 1;
  const seen = new Int32Array(out.length).fill(-1);
  const reach = km / EARTH_KM / RAD;
  const s2 = Math.sin(km / (2 * EARTH_KM)) ** 2;
  // Half width in longitude of the circle, by latitude of the centre (0.1°) and grid row.
  const LATS = 1801;
  const widths = new Float32Array(LATS * GRID_ROWS).fill(-2);
  const width = (la: number, row: number) => {
    const at = la * GRID_ROWS + row;
    let w = widths[at];
    if (w === -2) {
      const p = (la / 10 - 90) * RAD;
      const q = (GRID.south + row * GRID.step) * RAD;
      const x = (s2 - Math.sin((q - p) / 2) ** 2) / (Math.cos(p) * Math.cos(q));
      w = x < 0 ? -1 : x >= 1 ? 180 : (2 * Math.asin(Math.sqrt(x))) / RAD;
      widths[at] = w;
    }
    return w;
  };
  const mark = (k: number, lat: number, lon: number) => {
    const r0 = Math.max(0, Math.ceil((lat - reach - GRID.south) / GRID.step));
    const r1 = Math.min(GRID_ROWS - 1, Math.floor((lat + reach - GRID.south) / GRID.step));
    if (r0 > r1) return;
    const la = Math.round((lat + 90) * 10);
    // Longitudes are continuous along a track: bring the point near the grid.
    const middle = (GRID.west + GRID.east) / 2;
    const x = middle + ((((lon - middle + 180) % 360) + 360) % 360) - 180;
    for (let r = r0; r <= r1; r++) {
      const w = width(la, r);
      if (w < 0) continue;
      const c0 = Math.max(0, Math.ceil((x - w - GRID.west) / GRID.step));
      const c1 = Math.min(GRID_COLS - 1, Math.floor((x + w - GRID.west) / GRID.step));
      for (let i = r * GRID_COLS + c0; i <= r * GRID_COLS + c1; i++) {
        if (seen[i] !== k) {
          seen[i] = k;
          out[i] += w1;
          if (weight) squares[i] += w1 * w1;
        }
      }
    }
  };
  // Circles closer than a fifth of the distance cover the same places (at most 0.5 % of the distance
  // is lost between them), so the hours in between are skipped, except the last of a stretch.
  const skip = km / 5;
  const add = (k: number) => {
    if (weight) w1 = weight(k);
    if (kind !== "track") {
      const i = eventAt(t, k, kind);
      return mark(k, t.lat[i], t.lon[i]);
    }
    let done: [number, number] | null = null;
    let waiting: [number, number] | null = null;
    eachHour(t, k, (lat, lon, _h, i) => {
      if (phase !== null && t.phase[i] !== phase) {
        if (waiting) mark(k, ...waiting);
        done = waiting = null;
      } else if (done && distanceKm(done[0], done[1], lat, lon) < skip) waiting = [lat, lon];
      else {
        mark(k, lat, lon);
        done = [lat, lon];
        waiting = null;
      }
    });
    if (waiting) mark(k, ...(waiting as [number, number]));
  };
  return { out, squares, add };
}

export function density(
  t: Tracks, chosen: ArrayLike<number>, kind: DensityKind, km: number, phase: number | null = null
): Float32Array {
  const { out, add } = counter(t, kind, km, phase);
  for (let j = 0; j < chosen.length; j++) add(chosen[j]);
  return out;
}

/** Sum of the weights of the cyclones at each grid point, and of their squares (the variance of a count). */
export interface Density {
  rate: Float32Array;
  variance: Float32Array;
}

/** The same with a weight for each cyclone, in short slices, so that the page keeps answering; null when `stop()` says so. */
export async function densityInSlices(
  t: Tracks, chosen: ArrayLike<number>, kind: DensityKind, km: number, phase: number | null, weight: (k: number) => number, stop: () => boolean
): Promise<Density | null> {
  const { out, squares, add } = counter(t, kind, km, phase, weight);
  let since = performance.now();
  for (let j = 0; j < chosen.length; j++) {
    add(chosen[j]);
    if (j % 32 === 0 && performance.now() - since > 30) {
      await new Promise((r) => setTimeout(r));
      if (stop()) return null;
      since = performance.now();
    }
  }
  return stop() ? null : { rate: out, variance: squares };
}

/** Part of the area of the map (0–1) where a difference is clear, inside the region with every cyclone (60–20° S, 65° W–20° E). */
export function clearShare(clear: Uint8Array): number {
  let all = 0, n = 0;
  for (let lat = -60; lat <= -20; lat += GRID.step) {
    const w = Math.cos(lat * RAD);
    for (let lon = -65; lon <= 20; lon += GRID.step) {
      all += w;
      n += w * clear[((lat - GRID.south) / GRID.step) * GRID_COLS + (lon - GRID.west) / GRID.step];
    }
  }
  return n / all;
}

/** Below this number of cyclones, both groups together, a difference is never called clear. */
const MIN_FOR_DIFFERENCE = 10;

/**
 * A − B, and where it is clear: larger than twice the scatter expected if each cyclone came on its own (Poisson
 * counts). Cyclones come in spells and years differ, so the real scatter is larger: this is a minimum demand.
 */
export function difference(a: Density, b: Density): { rate: Float32Array; clear: Uint8Array } {
  const rate = a.rate.map((v, i) => v - b.rate[i]);
  const size = (d: Density, i: number) => (d.variance[i] ? d.rate[i] ** 2 / d.variance[i] : 0);
  const clear = Uint8Array.from(rate, (v, i) =>
    Math.abs(v) > 2 * Math.sqrt(a.variance[i] + b.variance[i]) && size(a, i) + size(b, i) >= MIN_FOR_DIFFERENCE ? 1 : 0
  );
  return { rate, clear };
}

/** Edges of nine bands from round steps (1, 2, 2.5, 4 or 5 × 10ⁿ), so that the largest value fits the last ones. */
export function bandEdges(max: number, bands = 9): number[] {
  if (!(max > 0)) return [];
  const raw = max / bands;
  const p = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 4, 5, 10].map((m) => m * p).find((s) => s * bands >= max * 0.999) ?? 10 * p;
  return Array.from({ length: bands }, (_, i) => Number((step * (i || 0.2)).toPrecision(6))).filter((e, i) => e <= max || i === 0);
}

// ─── A place ──────────────────────────────────────────────────────────────────

export interface Passage {
  k: number;
  /** First hour within the distance, in hours since 1970 UTC (genesis or lysis: that hour). */
  time: number;
  /** Hours within the distance (each hourly position counts one). */
  hours: number;
  nearestKm: number;
  /** Strongest values of the cyclone while within the distance, from the positions kept every 3 h. */
  vor: number;
  wind: number;
}

export function passagesAt(
  t: Tracks, chosen: ArrayLike<number>, place: { lat: number; lon: number }, km: number, kind: DensityKind, phase: number | null = null
): Passage[] {
  const out: Passage[] = [];
  const reach = km / EARTH_KM / RAD + 0.01;
  for (let j = 0; j < chosen.length; j++) {
    const k = chosen[j];
    let p: Passage | null = null;
    const test = (lat: number, lon: number, hour: number, i: number) => {
      if (Math.abs(lat - place.lat) > reach) return;
      const d = distanceKm(place.lat, place.lon, lat, lon);
      if (d > km || (kind === "track" && phase !== null && t.phase[i] !== phase)) return;
      p ??= { k, time: t.start[k] + hour, hours: 0, nearestKm: Infinity, vor: 0, wind: 0 };
      p.hours++;
      p.nearestKm = Math.min(p.nearestKm, d);
      p.vor = Math.max(p.vor, t.vor[i]);
      p.wind = Math.max(p.wind, t.wind[i]);
    };
    if (kind === "track") eachHour(t, k, test);
    else {
      const i = eventAt(t, k, kind);
      test(t.lat[i], t.lon[i], hourOf(t, k, i), i);
    }
    if (p) out.push(p);
  }
  return out;
}

// ─── Scope of the statistics ──────────────────────────────────────────────────

export interface Near {
  lat: number;
  lon: number;
  km: number;
  kind: DensityKind;
}

/** What a cyclone did inside a scope. */
export interface Scoped {
  k: number;
  hours: number;
  /** Length of the path inside the scope, km. */
  distance: number;
  /** km/h; NaN when the scope has no whole hour of path. */
  speed: number;
  /** Highest values. The wind is that of `Fields`; without them, that of the catalogue (within 6°). */
  vor: number;
  wind: number;
  hs: number;
  /** Mean of the positions over the sea. */
  sst: number;
}

/**
 * The cyclones of `chosen` that have at least one hour inside the scope, and their values there.
 * `near` with kind "track" keeps the hours within the distance; with "genesis", "peak" or "lysis" it only
 * chooses the cyclones (born, strongest or ended there) and the hours are those of the phase or the whole life.
 * Without phase and place, duration, distance and speed come from the hourly track; otherwise from the
 * positions every 3 h joined by straight lines.
 */
export function scoped(
  t: Tracks, fields: Fields | null, chosen: ArrayLike<number>, phase: number | null, near: Near | null
): Scoped[] {
  const out: Scoped[] = [];
  const reach = near ? near.km / EARTH_KM / RAD + 0.01 : 0;
  const inside = (lat: number, lon: number) =>
    Math.abs(lat - near!.lat) <= reach && distanceKm(near!.lat, near!.lon, lat, lon) <= near!.km;
  const byHour = phase !== null || near?.kind === "track";
  for (let j = 0; j < chosen.length; j++) {
    const k = chosen[j];
    if (near && near.kind !== "track") {
      const i = eventAt(t, k, near.kind);
      if (!inside(t.lat[i], t.lon[i])) continue;
    }
    const s: Scoped = { k, hours: 0, distance: 0, speed: NaN, vor: 0, wind: NaN, hs: NaN, sst: NaN };
    let sum = 0;
    let n = 0;
    let last = -1;
    const take = (i: number) => {
      if (i === last) return;
      last = i;
      if (t.vor[i] > s.vor) s.vor = t.vor[i];
      const wind = (fields ?? t).wind[i];
      if (wind > s.wind || Number.isNaN(s.wind)) s.wind = wind;
      if (!fields) return;
      if (fields.hs[i] > s.hs || Number.isNaN(s.hs)) s.hs = fields.hs[i];
      if (!Number.isNaN(fields.sst[i])) {
        sum += fields.sst[i];
        n++;
      }
    };
    if (byHour) {
      let steps = 0;
      let before: [number, number] | null = null;
      eachHour(t, k, (lat, lon, _h, i) => {
        if ((phase !== null && t.phase[i] !== phase) || (near?.kind === "track" && !inside(lat, lon))) {
          before = null;
          return;
        }
        s.hours++;
        take(i);
        if (before) {
          s.distance += distanceKm(before[0], before[1], lat, lon);
          steps++;
        }
        before = [lat, lon];
      });
      if (!s.hours) continue;
      if (steps) s.speed = s.distance / steps;
    } else {
      for (let i = t.first[k]; i < t.first[k + 1]; i++) take(i);
      s.hours = t.duration[k];
      s.distance = t.distance[k];
      s.speed = speedOf(t, k);
    }
    if (n) s.sst = sum / n;
    out.push(s);
  }
  return out;
}

// ─── Statistics ───────────────────────────────────────────────────────────────

/** Mean speed of the centre, km/h: length of the hourly track over the duration. */
export const speedOf = (t: Tracks, k: number) => t.distance[k] / t.duration[k];

export const SECTORS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"] as const;
/** Sector of 45° centred on the direction. */
export const sectorOf = (degrees: number) => Math.round(degrees / 45) % 8;

export const isoHour = (hours: number) => new Date(hours * 3.6e6).toISOString().slice(0, 19);

/** Quantile by linear interpolation; `sorted` is ascending. */
export function quantile(sorted: ArrayLike<number>, q: number): number {
  if (!sorted.length) return NaN;
  const x = (sorted.length - 1) * q;
  const i = Math.floor(x);
  return i + 1 < sorted.length ? sorted[i] + (x - i) * (sorted[i + 1] - sorted[i]) : sorted[i];
}

/** Share (0–1) of the values below v. */
export function shareBelow(sorted: ArrayLike<number>, v: number): number {
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (sorted[m] < v) lo = m + 1;
    else hi = m;
  }
  return sorted.length ? lo / sorted.length : NaN;
}

export interface Bin {
  from: number;
  /** null: everything from `from` up. */
  to: number | null;
  n: number;
}
/** Histogram with bins of `width` from `start`; the last of `bins` is open-ended. */
export function histogram(values: ArrayLike<number>, start: number, width: number, bins: number): Bin[] {
  const out: Bin[] = Array.from({ length: bins }, (_, i) => ({
    from: start + i * width, to: i === bins - 1 ? null : start + (i + 1) * width, n: 0,
  }));
  for (let i = 0; i < values.length; i++) {
    out[Math.min(bins - 1, Math.max(0, Math.floor((values[i] - start) / width)))].n++;
  }
  return out;
}
