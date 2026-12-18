import { MONTH_NAMES } from "@/types/cyclone";

/** Format ISO-8601 datetime string for display (e.g. "15 Mar 2001 06:00 UTC"). */
export function formatDatetime(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  const day = d.getUTCDate().toString().padStart(2, "0");
  const mon = MONTH_NAMES[d.getUTCMonth()];
  const year = d.getUTCFullYear();
  const hh = d.getUTCHours().toString().padStart(2, "0");
  const mm = d.getUTCMinutes().toString().padStart(2, "0");
  return `${day} ${mon} ${year} ${hh}:${mm} UTC`;
}

/** Format a coordinate value with hemisphere label. */
export function formatLat(lat: number): string {
  return `${Math.abs(lat).toFixed(2)}° ${lat < 0 ? "S" : "N"}`;
}

export function formatLon(lon: number): string {
  return `${Math.abs(lon).toFixed(2)}° ${lon < 0 ? "W" : "E"}`;
}

/**
 * Format a central relative vorticity value with its unit.
 *
 * The internal column is named vor42 — relative vorticity at 850 hPa,
 * spectrally filtered to T42 — but that name is never shown to the user.
 * Stored as a magnitude, so the value is positive for a Southern-Hemisphere
 * cyclone; the sign convention is not altered anywhere in the interface.
 */
export function formatVorticity(v: number): string {
  return `${v.toFixed(3)} × 10⁻⁵ s⁻¹`;
}

/**
 * Format a peak value in whichever display variable is active, with its unit.
 * Returns an em dash when the cyclone carries no value for that variable.
 */
export function formatDisplayValue(
  value: number | undefined,
  info: { unit: string; decimals: number } | null,
): string {
  if (value === undefined || value === null || !Number.isFinite(value)) return "—";
  return `${value.toFixed(info?.decimals ?? 2)} ${info?.unit ?? ""}`.trim();
}

/** Format an energetics value (W m⁻² or J m⁻²) with SI suffix. */
export function formatEnergetics(value: number, unit: string): string {
  return `${value.toFixed(3)} ${unit}`;
}

/** Convert duration in hours to a human-readable string. */
export function formatDuration(hours: number): string {
  const d = Math.floor(hours / 24);
  const h = hours % 24;
  if (d === 0) return `${h} h`;
  if (h === 0) return `${d} d`;
  return `${d} d ${h} h`;
}

/** Month number → short name (1-indexed). */
export function monthName(month: number): string {
  return MONTH_NAMES[month - 1] ?? String(month);
}

// Wind colour scales live in "@/lib/colors" (getWindColor, windBands).

/**
 * Make a longitude sequence continuous across the ±180° meridian, for drawing
 * only: each value is moved by a multiple of 360° so that no step between
 * consecutive points exceeds 180°. Leaflet then draws a track that crosses the
 * antimeridian as one short line instead of a stroke across the whole map. The
 * stored data keep their −180..180 longitudes; labels show those values.
 */
export function unwrapLons(lons: number[]): number[] {
  const out: number[] = [];
  for (let i = 0; i < lons.length; i++) {
    if (i === 0) {
      out.push(lons[0]);
      continue;
    }
    let v = lons[i];
    const prev = out[i - 1];
    while (v - prev > 180) v -= 360;
    while (v - prev < -180) v += 360;
    out.push(v);
  }
  return out;
}

/** GeoJSON-order [lon, lat] pairs → Leaflet [lat, lon], continuous across ±180°. */
export function toLeafletPath(coords: [number, number][]): [number, number][] {
  const lons = unwrapLons(coords.map(([lon]) => lon));
  return coords.map(([, lat], i) => [lat, lons[i]] as [number, number]);
}
