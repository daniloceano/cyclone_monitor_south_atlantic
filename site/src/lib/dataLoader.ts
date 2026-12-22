/**
 * Data loading utilities for the cyclone monitor.
 *
 * Architecture:
 *   - summary_south_america.json (small) is loaded first for the default view,
 *     then summary.json (all cyclones, several MB) in the background.
 *   - details/{year}.json and wind/{year}.json are lazy-loaded when a track is
 *     first clicked and kept in module-level Maps, so subsequent clicks on
 *     tracks from the same year are instant.
 *
 * All files are static assets in public/data/, served as plain files by the web
 *   server on MASTER (see docs/deployment-master.md).
 */

import {
  BasinCollection,
  BasinIntersections,
  CatalogueStats,
  SatelliteEntry,
  SatelliteLegend,
  SatelliteProduct,
  SatelliteValueProduct,
  SatelliteYearIndex,
  SourcesRegistry,
  SummaryData,
  TrackDetail,
  WindMeta,
  WindYearData,
  YearDetails,
} from "@/types/cyclone";

// Where the data files are served from. Empty base path in local development (`/data`);
// on a server where the site lives under a sub-path (e.g. `/monitor`), the build
// sets NEXT_PUBLIC_BASE_PATH so fetches go to `/monitor/data`. next/link adds
// the base path to page links by itself, but fetch() does not.
const DATA_BASE = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/data`;

// Module-level caches (persist across React re-renders within a session)
let summaryCache: SummaryData | null = null;
const detailsCache = new Map<number, YearDetails>();

/** Load summary.json. Subsequent calls return the in-memory cache. */
export async function loadSummary(): Promise<SummaryData> {
  if (summaryCache) return summaryCache;
  const res = await fetch(`${DATA_BASE}/summary.json`);
  if (!res.ok) throw new Error(`Failed to load summary.json (HTTP ${res.status})`);
  summaryCache = (await res.json()) as SummaryData;
  return summaryCache;
}

/**
 * Load summary_south_america.json, the small first download: summary.json with
 * only the cyclones whose genesis is over South America (the default view).
 * Returns null when the file is absent (older data); the caller then waits for
 * summary.json.
 */
export async function loadSummarySubset(): Promise<SummaryData | null> {
  try {
    const res = await fetch(`${DATA_BASE}/summary_south_america.json`);
    if (!res.ok) return null;
    return (await res.json()) as SummaryData;
  } catch {
    return null;
  }
}

/** Load details/{year}.json for a given year. Cached after first load. */
export async function loadYearDetails(year: number): Promise<YearDetails> {
  if (detailsCache.has(year)) return detailsCache.get(year)!;
  const res = await fetch(`${DATA_BASE}/details/${year}.json`);
  if (!res.ok)
    throw new Error(`Failed to load details/${year}.json (HTTP ${res.status})`);
  const data = (await res.json()) as YearDetails;
  detailsCache.set(year, data);
  return data;
}

/** Retrieve a single track's detail from an already-loaded YearDetails object. */
export function getTrackDetail(
  yearDetails: YearDetails,
  trackId: number
): TrackDetail | null {
  return yearDetails.tracks[String(trackId)] ?? null;
}

// ─── Wind loaders ─────────────────────────────────────────────────────────────
//
// One file per year holds every wind level, so switching between 10 m and 100 m
// costs no extra fetch — the data for both is already in hand.

let windMetaCache: WindMeta | null = null;
const windYearCache = new Map<number, WindYearData>();

/**
 * Load wind/meta.json once per session.
 * Returns null (no throw) if absent — the wind diagnostics are optional.
 */
export async function loadWindMeta(): Promise<WindMeta | null> {
  if (windMetaCache) return windMetaCache;
  try {
    const res = await fetch(`${DATA_BASE}/wind/meta.json`);
    if (!res.ok) return null;
    windMetaCache = (await res.json()) as WindMeta;
    return windMetaCache;
  } catch {
    return null;
  }
}

/**
 * Load wind/{year}.json. Cached after first load.
 *
 * `year` is the cyclone's own year (track_id / 10000), which is how the files
 * are keyed — not the genesis year, which can differ by one for a cyclone that
 * forms in late December.
 *
 * Returns null if the file is absent or cannot be parsed.
 */
export async function loadWindYear(year: number): Promise<WindYearData | null> {
  if (windYearCache.has(year)) return windYearCache.get(year)!;
  try {
    const res = await fetch(`${DATA_BASE}/wind/${year}.json`);
    if (!res.ok) return null;
    const data = (await res.json()) as WindYearData;
    windYearCache.set(year, data);
    return data;
  } catch {
    return null;
  }
}

// ─── Provenance ───────────────────────────────────────────────────────────────

let sourcesCache: SourcesRegistry | null = null;

/**
 * Load sources.json — the provenance registry emitted from
 * data/metadata/sources.json.
 *
 * The About page renders from this rather than restating DOIs, so a correction
 * to the registry reaches the site without editing any component.
 */
export async function loadSources(): Promise<SourcesRegistry | null> {
  if (sourcesCache) return sourcesCache;
  try {
    const res = await fetch(`${DATA_BASE}/sources.json`);
    if (!res.ok) return null;
    sourcesCache = (await res.json()) as SourcesRegistry;
    return sourcesCache;
  } catch {
    return null;
  }
}

/**
 * Load catalogue_stats.json (counts behind the About page). Written by
 * scripts/build_site_data_from_catalogue.py; null for builds without it.
 */
export async function loadCatalogueStats(): Promise<CatalogueStats | null> {
  try {
    const res = await fetch(`${DATA_BASE}/catalogue_stats.json`);
    if (!res.ok) return null;
    return (await res.json()) as CatalogueStats;
  } catch {
    return null;
  }
}

// ─── Sedimentary Basin loaders ────────────────────────────────────────────────

let basinCollectionCache: BasinCollection | null = null;
let basinIntersectionsCache: BasinIntersections | null = null;

/**
 * Load basins.geojson containing all sedimentary basin polygons.
 * Cached after first load.
 * Returns null (no throw) if the file is absent — basin data is optional.
 */
export async function loadBasins(): Promise<BasinCollection | null> {
  if (basinCollectionCache) return basinCollectionCache;
  try {
    const res = await fetch(`${DATA_BASE}/basins.geojson`);
    if (!res.ok) return null;
    basinCollectionCache = (await res.json()) as BasinCollection;
    return basinCollectionCache;
  } catch {
    return null;
  }
}

/**
 * Load basin_intersections.json containing pre-computed track-basin intersections.
 * Cached after first load.
 * Returns null (no throw) if the file is absent — basin data is optional.
 */
export async function loadBasinIntersections(): Promise<BasinIntersections | null> {
  if (basinIntersectionsCache) return basinIntersectionsCache;
  try {
    const res = await fetch(`${DATA_BASE}/basin_intersections.json`);
    if (!res.ok) return null;
    basinIntersectionsCache = (await res.json()) as BasinIntersections;
    return basinIntersectionsCache;
  } catch {
    return null;
  }
}

// ─── Satellite imagery (front CM-05) ──────────────────────────────────────────

const satelliteIndexCache = new Map<number, SatelliteYearIndex | null>();
let satelliteLegendCache: SatelliteLegend | null | undefined;

/**
 * Load satellite/index/{year}.json (genesis year). Returns null when the file is
 * absent: no images for that year, or a build without satellite data.
 */
export async function loadSatelliteIndex(year: number): Promise<SatelliteYearIndex | null> {
  if (satelliteIndexCache.has(year)) return satelliteIndexCache.get(year)!;
  let data: SatelliteYearIndex | null = null;
  try {
    const res = await fetch(`${DATA_BASE}/satellite/index/${year}.json`);
    if (res.ok) data = (await res.json()) as SatelliteYearIndex;
  } catch {
    data = null;
  }
  satelliteIndexCache.set(year, data);
  return data;
}

/** Load satellite/legend.json (colour tables of the products). Null when absent. */
export async function loadSatelliteLegend(): Promise<SatelliteLegend | null> {
  if (satelliteLegendCache !== undefined) return satelliteLegendCache;
  try {
    const res = await fetch(`${DATA_BASE}/satellite/legend.json`);
    satelliteLegendCache = res.ok ? ((await res.json()) as SatelliteLegend) : null;
  } catch {
    satelliteLegendCache = null;
  }
  return satelliteLegendCache;
}

/**
 * Images of the gallery's cases (front CM-12, scripts/build_notable_layers.py), centred on
 * the published positions. Cases have text ids; catalogue cyclones have numbers.
 */
const NOTABLE_SATELLITE = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/notable/satellite`;

export interface NotableSatellite {
  tracks: Record<string, SatelliteEntry[]>;
  legend: SatelliteLegend;
}

let notableSatelliteCache: Promise<NotableSatellite | null> | null = null;
export function loadNotableSatellite(): Promise<NotableSatellite | null> {
  const get = async (name: string) => {
    const res = await fetch(`${NOTABLE_SATELLITE}/${name}.json`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  };
  notableSatelliteCache ??= Promise.all([get("index"), get("legend")])
    .then(([index, legend]) => ({ tracks: index.tracks, legend }))
    .catch(() => {
      notableSatelliteCache = null; // try again next time
      return null;
    });
  return notableSatelliteCache;
}

/** URL of one image: satellite/{product}/{year}/{trackId}_{YYYYMMDDHH}.webp */
export function satelliteImageUrl(
  product: SatelliteProduct,
  trackId: number | string,
  isoTime: string
): string {
  const stamp = isoTime.slice(0, 13).replace(/[-T]/g, "");
  if (typeof trackId === "string") return `${NOTABLE_SATELLITE}/${product}/${trackId}_${stamp}.webp`;
  return `${DATA_BASE}/satellite/${product}/${isoTime.slice(0, 4)}/${trackId}_${stamp}.webp`;
}

/** URL of one value crop (front CM-10): satellite_values/{product}/{year}/{trackId}_{YYYYMMDDHH}.u8.gz */
export function satelliteValueUrl(
  product: SatelliteValueProduct,
  trackId: number | string,
  isoTime: string
): string {
  const stamp = isoTime.slice(0, 13).replace(/[-T]/g, "");
  if (typeof trackId === "string") return `${NOTABLE_SATELLITE}/${product}/${trackId}_${stamp}.u8.gz`;
  return `${DATA_BASE}/satellite_values/${product}/${isoTime.slice(0, 4)}/${trackId}_${stamp}.u8.gz`;
}

/** Coastlines drawn over the satellite values (Natural Earth 1:50m land rings, CM-10). */
let coastlinesCache: Promise<number[][] | null> | null = null;
export function loadCoastlines(): Promise<number[][] | null> {
  if (!coastlinesCache) {
    coastlinesCache = fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/geo/coastlines_50m.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => (d && Array.isArray(d.rings) ? (d.rings as number[][]) : null))
      .catch(() => null);
  }
  return coastlinesCache;
}
